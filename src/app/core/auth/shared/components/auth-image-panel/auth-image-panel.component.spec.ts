import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthImagePanelComponent } from './auth-image-panel.component';

describe('AuthImagePanelComponent', () => {
  let component: AuthImagePanelComponent;
  let fixture: ComponentFixture<AuthImagePanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthImagePanelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthImagePanelComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
