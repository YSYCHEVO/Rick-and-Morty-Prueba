import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';

// Components
import { CharacterListComponent } from './components/character-list/character-list.component';
import { CharacterCardComponent } from './components/character-card/character-card.component';
import { CharacterDetailComponent } from './components/character-detail/character-detail.component';

// PrimeNG 20
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { PaginatorModule } from 'primeng/paginator';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogService } from 'primeng/dynamicdialog';

@NgModule({
  declarations: [
    App,
    CharacterListComponent,
    CharacterCardComponent,
    CharacterDetailComponent
  ],
  imports: [
    BrowserModule, 
    AppRoutingModule,
    FormsModule,
    CommonModule,
    PaginatorModule,
    ProgressSpinnerModule,
    DynamicDialogModule,
    ButtonModule,
    InputTextModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAnimations(),
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
            darkModeSelector: '.my-app-dark'
        }
      }
    }),
    DialogService
  ],
  bootstrap: [App],
})
export class AppModule {}
