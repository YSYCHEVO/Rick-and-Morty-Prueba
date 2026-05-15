import { Injectable } from '@angular/core';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Injectable({
  providedIn: 'root'
})
export class DialogRegistryService {
  private refs: DynamicDialogRef[] = [];

  add(ref: DynamicDialogRef | null) {
    if (ref) {
      this.refs.push(ref);
      ref.onClose.subscribe(() => {
        this.refs = this.refs.filter(r => r != ref);
      });
    }
  }

  closeAll() {
    this.refs.forEach(ref => ref.close());
    this.refs = [];
  }
}
