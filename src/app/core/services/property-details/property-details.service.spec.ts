/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { PropertyDetailsService } from './property-details.service';

describe('Service: PropertyDetails', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PropertyDetailsService]
    });
  });

  it('should ...', inject([PropertyDetailsService], (service: PropertyDetailsService) => {
    expect(service).toBeTruthy();
  }));
});
