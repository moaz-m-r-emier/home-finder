import { Component } from '@angular/core';
import { AiAssistantComponent } from '../ai-assistant/ai-assistant.component';
import { PropertyComponent } from './Property/Property.component';

@Component({
  imports: [AiAssistantComponent, PropertyComponent],
  selector: 'app-search',
  styleUrl: './search.component.css',
  templateUrl: './search.component.html',
})
export class SearchComponent {}
