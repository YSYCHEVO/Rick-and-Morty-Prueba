import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private _favorites = signal<any[]>(this.loadFavorites());

  favorites = computed(() => this._favorites());

  constructor() {}

  private loadFavorites(): any[] {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  }

  toggleFavorite(character: any) {
    const current = this._favorites();
    const index = current.findIndex(f => f.id == character.id);

    if (index != -1) {
      // Remove
      const updated = current.filter(f => f.id != character.id);
      this._favorites.set(updated);
    } else {
      // Add
      this._favorites.set([...current, character]);
    }
    localStorage.setItem('favorites', JSON.stringify(this._favorites()));
  }

  isFavorite(id: number): boolean {
    return this._favorites().some(f => f.id == id);
  }
}
