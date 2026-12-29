import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { Property } from '../property';
import { MyHomeFeatureService } from '../../../core/services/home/my-home-feature.service';
import { MessagesService } from '../../../core/services/messages/messages.service';
import {
  SendMessageRequest,
  SendMessageResponse,
} from '../../../core/models/messages/messages.interface';
import { SavedService } from '../../../core/services/saved/saved.service';

@Component({
  selector: 'app-featured-properties',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule],
  templateUrl: './featured-properties.component.html',
  styleUrl: './featured-properties.component.css',
})
export class FeaturedPropertiesComponent implements OnInit {
  private readonly myHomeFeatureService = inject(MyHomeFeatureService);
  private readonly messageService = inject(MessagesService);
  private readonly savedService = inject(SavedService);

  // Properties
  properties = signal<Property[]>([]);

  // Saved Properties IDs
  savedIds = signal<number[]>([]);

  // Loading & Error
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Favorite Loading
  favoriteLoadingIds = signal<number[]>([]);

  // Modal State
  isMessageModalOpen = signal(false);

  // Selected Property
  selectedProperty = signal<Property | null>(null);

  // Message Content
  messageContent = signal('');

  // Message Loading & Feedback
  isSendingMessage = signal(false);
  messageError = signal('');
  messageSuccess = signal('');

  ngOnInit(): void {
    this.getFeaturedProperties();
    this.getSavedProperties();
  }

  // Get Featured Properties
  getFeaturedProperties(): void {
    console.log('1. getFeaturedProperties STARTED');

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.myHomeFeatureService.searchProperties({}).subscribe({
      next: (response) => {
        console.log('2. API SUCCESS:', response);
        console.log('3. RESPONSE LENGTH:', response.length);

        response.forEach((property) => {
          console.log(`Property ID: ${property.id}`);
          console.log('Images:', property.images);
          console.log('Image URL:', property.images?.[0]?.imageUrl);
        });

        const featuredProperties = [...response]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 4);

        this.properties.set(featuredProperties);
        this.isLoading.set(false);
      },

      error: (error) => {
        console.error('2. API ERROR:', error);

        this.errorMessage.set('Failed to load featured properties. Please try again.');

        this.isLoading.set(false);
      },
    });
  }

  // Open Message Modal
  openMessageModal(property: Property): void {
    this.selectedProperty.set(property);
    this.messageContent.set('');
    this.messageError.set('');
    this.messageSuccess.set('');
    this.isMessageModalOpen.set(true);
  }

  // Close Message Modal
  closeMessageModal(): void {
    if (this.isSendingMessage()) {
      return;
    }

    this.isMessageModalOpen.set(false);
    this.selectedProperty.set(null);
    this.messageContent.set('');
    this.messageError.set('');
    this.messageSuccess.set('');
  }

  // Send Message
  sendMessage(): void {
    const property = this.selectedProperty();
    const content = this.messageContent().trim();

    if (!property || !content || this.isSendingMessage()) {
      return;
    }

    const payload: SendMessageRequest = {
      propertyId: property.id,
      receiverId: property.ownerId,
      content,
    };

    this.isSendingMessage.set(true);
    this.messageError.set('');
    this.messageSuccess.set('');

    this.messageService
      .sendMessage(payload)
      .pipe(
        finalize(() => {
          this.isSendingMessage.set(false);
        }),
      )
      .subscribe({
        next: (response: SendMessageResponse) => {
          this.messageSuccess.set(response.message ?? 'Message sent successfully');

          this.messageContent.set('');
          this.closeMessageModal();
        },

        error: (error) => {
          console.error('Send Message Error:', error);

          this.messageError.set(
            error?.error?.message || 'Failed to send your message. Please try again.',
          );
        },
      });
  }

  // Get Saved Properties
  getSavedProperties(): void {
    this.savedService.getSaved().subscribe({
      next: (response) => {
        this.savedIds.set(response.map((item) => item.property.id));
      },

      error: (error) => {
        console.error('Failed to load saved properties:', error);
      },
    });
  }

  // Check If Property Is Saved
  isSaved(propertyId: number): boolean {
    return this.savedIds().includes(propertyId);
  }

  // Toggle Favorite
  toggleFavorite(event: Event, propertyId: number): void {
    event.stopPropagation();
    event.preventDefault();

    if (this.favoriteLoadingIds().includes(propertyId)) {
      return;
    }

    this.favoriteLoadingIds.update((ids) => [...ids, propertyId]);

    const request = this.isSaved(propertyId)
      ? this.savedService.removeFromSaved(propertyId)
      : this.savedService.addToSaved(propertyId);

    request.subscribe({
      next: () => {
        this.savedIds.update((ids) =>
          this.isSaved(propertyId) ? ids.filter((id) => id !== propertyId) : [...ids, propertyId],
        );

        this.favoriteLoadingIds.update((ids) => ids.filter((id) => id !== propertyId));
      },

      error: (error) => {
        console.error('Failed to update favorite:', error);

        this.favoriteLoadingIds.update((ids) => ids.filter((id) => id !== propertyId));
      },
    });
  }
}
