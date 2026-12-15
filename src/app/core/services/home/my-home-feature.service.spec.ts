/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { MyHomeFeatureService } from './my-home-feature.service';

describe('Service: MyHomeFeature', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MyHomeFeatureService]
    });
  });

  it('should ...', inject([MyHomeFeatureService], (service: MyHomeFeatureService) => {
    expect(service).toBeTruthy();
  }));
});
