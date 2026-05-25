import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CardsService {
  private http = inject(HttpClient)

  signUp(info: any) {
    return this.http.post("https://api.everrest.educata.dev/auth/sign_up", info)
  }

  signIn(info: any) {
    return this.http.post("https://api.everrest.educata.dev/auth/sign_in", info)
  }

  signOut(token: string) {
    return this.http.post("https://api.everrest.educata.dev/auth/sign_out", {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: 'text' as 'json'
      }
    )
  }

  refreshToken() {
    const refresh = sessionStorage.getItem("refresh_token");

    return this.http.post("https://api.everrest.educata.dev/auth/refresh",
      {
        refresh_token: refresh
      }
    )
  }

  getCurrentUser() {
    const token = sessionStorage.getItem("access_token");

    return this.http.get("https://api.everrest.educata.dev/auth", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  }

  updateUser(data: any) {
    const token = sessionStorage.getItem("access_token");

    return this.http.patch("https://api.everrest.educata.dev/auth/update", data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
  }

  changePassword(data: any) {
    const token = sessionStorage.getItem("access_token");

    return this.http.patch("https://api.everrest.educata.dev/auth/change_password", data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
  }

  deleteAccount() {
    const token = sessionStorage.getItem("access_token");

    return this.http.delete("https://api.everrest.educata.dev/auth/delete",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

  verifyEmail(email: string) {
    return this.http.post("https://api.everrest.educata.dev/auth/recovery",
      { email }
    );
  }

  recoveryPassword(email: string) {
    return this.http.post("https://api.everrest.educata.dev/auth/recovery",
      { email }
    );
  }
}
