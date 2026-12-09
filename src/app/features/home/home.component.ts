import { Component } from '@angular/core';
import { FeaturedPropertiesComponent } from './featured-properties/featured-properties.component';
import { AiAssistantComponent } from '../ai-assistant/ai-assistant.component';

@Component({
  imports: [FeaturedPropertiesComponent, AiAssistantComponent],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
})
export class HomeComponent {}
