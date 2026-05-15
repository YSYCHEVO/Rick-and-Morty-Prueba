import { Component, OnInit, Optional } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-character-detail',
  templateUrl: './character-detail.component.html',
  styleUrl: './character-detail.component.css',
  standalone: false
})
export class CharacterDetailComponent implements OnInit {
  character: any;

  constructor(
    @Optional() public ref: DynamicDialogRef,
    @Optional() public config: DynamicDialogConfig
  ) {}

  ngOnInit() {
    if (this.config != null && this.config.data != null) {
      this.character = this.config.data.character;
    }
  }

  close() {
    if (this.ref != null) {
      this.ref.close();
    }
  }
}
