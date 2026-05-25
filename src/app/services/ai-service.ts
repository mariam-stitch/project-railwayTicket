import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Trains } from '../models/train.interface';
import { HttpClient, HttpHeaders } from '@angular/common/http';
 
@Injectable({
  providedIn: 'root',
})
export class AiService { 
  private cache = new Map<string, string>();
 
  private buildTrainContext(trains: Trains[]): string {
 
    if (!trains.length) {
      return 'რეისები ვერ მოიძებნა';
    }
 
    return trains.map(t => `
      მატარებელი #${t.number}
      მარშრუტი: ${t.from} → ${t.to}
      გასვლა: ${t.departure}
      ჩასვლა: ${t.arrive}
      `).join('\n');
    }
 
  askTrain(question: string, trains: Trains[]): Observable<string> {
  const cacheKey = question;
 
  if (this.cache.has(cacheKey)) {
    return of(this.cache.get(cacheKey)!);
  }
 
  const trainContext = this.buildTrainContext(trains);
 
  const body = {
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    temperature: 0,
    stream: true,
    system: `შენ ხარ Railway Assistant.
            უპასუხე მხოლოდ ქართულად.
            იყავი მოკლე და გასაგები.
            გამოიყენე მხოლოდ მოცემული რეისების მონაცემები.
            თუ ინფორმაცია არ არსებობს, დაწერე: "ინფორმაცია ვერ მოიძებნა".
            თუ რამდენიმე რეისია, ჩამოწერე სიის ფორმატში.
            თუ რეისი ვერ მოიძებნა, შესთავაზე სხვა დრო.
            დროები დაწერე მკაფიოდ.
            არ მოიგონო ინფორმაცია.`,
    messages: [{
      role: 'user',
      content: `რეისები:\n${trainContext}\n\nკითხვა: ${question}`
    }]
  };
 
  return new Observable<string>(observer => {
    fetch('/api-claude/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': '',
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify(body)
    }).then(async res => {
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
 
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
 
        const lines = decoder.decode(value).split('\n').filter(l => l.startsWith('data: '));
 
        for (const line of lines) {
          const data = line.replace('data: ', '');
          if (data === '[DONE]') continue;
          try {
            const delta = JSON.parse(data)?.delta?.text;
            if (delta) {
              fullText += delta;
              observer.next(fullText);
            }
          } catch {}
        }
      }
 
      this.cache.set(cacheKey, fullText);
      observer.complete();
    }).catch(() => observer.error('შეცდომა'));
  });
}
}
 