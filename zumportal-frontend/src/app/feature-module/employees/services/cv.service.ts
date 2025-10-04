import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from 'src/app/ENVIRONMENTS/environment';

@Injectable({
  providedIn: 'root'
})
export class CvService {
  host = environment.apiUrl+"/cv/"
  constructor(private http: HttpClient) {}

  //Profile Summary

  getUserSummary(id:string): Observable<any> {
      return this.http.get(`${this.host}summary/${id}`)
    }

  updateUserSummary(id: string, summary: any): Observable<any> {
    return this.http.put(`${this.host}summary/${id}/`, summary);
  }


  //Skill

  getUserSkill(id:string): Observable<any> {
      return this.http.get(`${this.host}skill/${id}`)
    }

    addSkill(id :string, skill: any): Observable<any> {
    return this.http.post(`${this.host}skill/${id}/`, skill);
  }

  //DigitalComptencie

    addDigitalCompetencie(id :string, digitalcomptencie: any): Observable<any> {
    return this.http.post(`${this.host}digitalcompetencie/${id}/`, digitalcomptencie);
  }

    getDigitalCompetencie(id:string): Observable<any> {
      return this.http.get(`${this.host}digitalcompetencie/${id}`)
    }

    //Language

    addLanguage(id :string, language: any): Observable<any> {
    return this.http.post(`${this.host}language/${id}/`, language);
  }

    getLanguage(id:string): Observable<any> {
      return this.http.get(`${this.host}language/${id}`)
    }

    getSortedLanguageNames(): Observable<string[]> {
    return this.http.get<any[]>("https://libretranslate.com/languages").pipe(
      map((languages) =>
        languages
          .map(lang => lang.name)
          .sort((a, b) => a.localeCompare(b))
      )
    );
  }
  getLanguagelevel(): Observable<any> {
      return this.http.get(`${this.host}language/level`)
    }

    //Certification

    addCertification(id :string, certification: any): Observable<any> {
    return this.http.post(`${this.host}certification/${id}/`, certification);
    }

    getCertification(id:string): Observable<any> {
      return this.http.get(`${this.host}certification/${id}`)
    }



    //Training


    addTraining(id :string, training: any): Observable<any> {
    return this.http.post(`${this.host}training/${id}/`, training);
    }

    getTraining(id:string): Observable<any> {
      return this.http.get(`${this.host}training/${id}`)
    }


    // Education


    addEducation(id :string, education: any): Observable<any> {
    return this.http.post(`${this.host}education/${id}/`, education);
    }

    getEducation(id:string): Observable<any> {
      return this.http.get(`${this.host}education/${id}`)   }

      //Experience


      addExperience(id :string, experience: any): Observable<any> {
    return this.http.post(`${this.host}experience/${id}/`, experience);
    }

    getExperience(id:string): Observable<any> {
      return this.http.get(`${this.host}experience/${id}`)   }
}

