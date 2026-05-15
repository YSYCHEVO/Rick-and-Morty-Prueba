import { Component, OnInit, OnDestroy, signal, computed, effect, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CharactersService } from '../../services/characters.service';
import { FavoritesService } from '../../services/favorites.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DialogRegistryService } from '../../services/dialog-registry.service';
import { CharacterDetailComponent } from '../character-detail/character-detail.component';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-character-list',
  templateUrl: './character-list.component.html',
  styleUrl: './character-list.component.css',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CharacterListComponent implements OnInit, OnDestroy {
  private searchSubject = new Subject<string>();
  characters = signal<any[]>([]);
  searchTerm = signal<string>('');
  currentPage = signal<number>(1);
  totalPages = signal<number>(0);
  totalRecords = signal<number>(0);
  loading = signal<boolean>(false);
  showOnlyFavorites = signal<boolean>(false);
  pageSize = 20;
  skeletonItems = Array(20).fill(0);

  private ref: DynamicDialogRef | null = null;

  constructor(
    private charactersService: CharactersService,
    public favoritesService: FavoritesService,
    private dialogService: DialogService,
    private dialogRegistry: DialogRegistryService,
    private cdr: ChangeDetectorRef
  ) {
    // Setup debounced search
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(term => {
      this.searchTerm.set(term);
      this.currentPage.set(1);
    });

    // Re-fetch characters when page or search term changes
    effect(() => {
      if (!this.showOnlyFavorites()) {
        this.loadCharacters();
      }
    });
  }

  ngOnInit() {
    this.loadCharacters();
  }

  loadCharacters() {
    this.loading.set(true);
    this.charactersService.getCharacters(this.currentPage(), this.searchTerm())
      .subscribe({
        next: (data) => {
          this.characters.set(data.results);
          this.totalPages.set(data.info.pages);
          this.totalRecords.set(data.info.count);
          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: () => {
          this.characters.set([]);
          this.totalPages.set(0);
          this.totalRecords.set(0);
          this.loading.set(false);
          this.cdr.markForCheck();
        }
      });
  }

  onSearch(term: string) {
    this.searchSubject.next(term);
    this.cdr.markForCheck();
  }

  onPageChange(event: any) {
    this.currentPage.set(event.page + 1);
    this.cdr.markForCheck();
  }

  goHome() {
    this.searchTerm.set('');
    this.searchSubject.next('');
    this.currentPage.set(1);
    this.showOnlyFavorites.set(false);
    this.cdr.markForCheck();
  }

  trackById(index: number, item: any): number {
    return item.id;
  }

  openDetails(character: any) {
    this.ref = this.dialogService.open(CharacterDetailComponent, {
      data: { character },
      width: '500px',
      contentStyle: { overflow: 'auto', padding: '0', background: 'transparent' },
      baseZIndex: 10000,
      showHeader: false,
      closable: true,
      styleClass: 'senior-dialog'
    });

    this.dialogRegistry.add(this.ref);

    if (this.ref != null) {
      this.ref.onClose.subscribe(() => {
        this.ref = null;
      });
    }
  }

  toggleFavorite(character: any) {
    this.favoritesService.toggleFavorite(character);
  }

  get displayedCharacters() {
    if (this.showOnlyFavorites()) {
      const favs = this.favoritesService.favorites();
      const term = this.searchTerm().toLowerCase();
      if (term == '') return favs;
      return favs.filter(c => c.name.toLowerCase().includes(term));
    }
    return this.characters();
  }

  ngOnDestroy() {
    if (this.ref) {
      this.ref.close();
    }
  }
}
