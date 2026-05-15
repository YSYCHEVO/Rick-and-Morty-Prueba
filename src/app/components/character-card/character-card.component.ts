import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-character-card',
  templateUrl: './character-card.component.html',
  styleUrl: './character-card.component.css',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CharacterCardComponent {
  @Input() character: any;
  @Input() isFavorite: boolean = false;
  @Output() toggleFavorite = new EventEmitter<void>();
  @Output() viewDetails = new EventEmitter<void>();

  onToggleFavorite(event: Event) {
    event.stopPropagation();
    this.toggleFavorite.emit();
  }
}
