import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CharactersService {
  private apiUrl = 'https://rickandmortyapi.com/api/character';
  private cache = new Map<string, any>();

  constructor(private http: HttpClient) {}

  getCharacters(page: number = 1, name: string = ''): Observable<any> {
    const cacheKey = `${page}-${name}`;
    if (this.cache.has(cacheKey)) {
      const cachedData = this.cache.get(cacheKey);
      // If we have the data, we return it but also trigger a prefetch for the next page if possible
      if (cachedData.info && cachedData.info.pages && page < cachedData.info.pages) {
        this.prefetch(page + 1, name);
      }
      return new Observable(observer => {
        observer.next(cachedData);
        observer.complete();
      });
    }

    let url = `${this.apiUrl}/?page=${page}`;
    if (name != '') {
      url += `&name=${name}`;
    }
    
    return new Observable(observer => {
      this.http.get<any>(url).subscribe({
        next: (data) => {
          this.cache.set(cacheKey, data);
          // Prefetch the next page automatically if it exists
          if (data.info && data.info.pages && page < data.info.pages) {
            this.prefetch(page + 1, name);
          }
          observer.next(data);
          observer.complete();
        },
        error: (err) => observer.error(err)
      });
    });
  }

  private prefetch(page: number, name: string) {
    const cacheKey = `${page}-${name}`;
    if (this.cache.has(cacheKey)) return;

    let url = `${this.apiUrl}/?page=${page}`;
    if (name != '') {
      url += `&name=${name}`;
    }

    this.http.get<any>(url).subscribe({
      next: (data) => this.cache.set(cacheKey, data),
      error: () => {} // Silent fail for prefetch
    });
  }

  // NEW: Support custom page sizes by merging API results
  getCharactersCustomPage(uiPage: number, uiSize: number, name: string = ''): Observable<any> {
    const apiSize = 20;
    const startIndex = (uiPage - 1) * uiSize;
    const endIndex = (uiPage * uiSize) - 1;
    
    const startApiPage = Math.floor(startIndex / apiSize) + 1;
    const endApiPage = Math.floor(endIndex / apiSize) + 1;
    
    const requests: Observable<any>[] = [];
    for (let p = startApiPage; p <= endApiPage; p++) {
      requests.push(this.getCharacters(p, name));
    }
    
    return new Observable(observer => {
      import('rxjs').then(rxjs => {
        rxjs.forkJoin(requests).subscribe({
          next: (responses: any[]) => {
            let allResults: any[] = [];
            responses.forEach(res => allResults = [...allResults, ...res.results]);
            
            // Calculate local slice
            const localStart = startIndex % apiSize;
            const finalResults = allResults.slice(localStart, localStart + uiSize);
            
            observer.next({
              results: finalResults,
              info: responses[0].info // Use first page info for totals
            });
            observer.complete();
          },
          error: (err) => observer.error(err)
        });
      });
    });
  }

  getCharacterById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }
}
