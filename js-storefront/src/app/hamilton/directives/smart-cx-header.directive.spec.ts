/**
 * Unit Tests for SmartCxHeaderDirective
 * File location: src/app/hamilton/directives/smart-cx-header.directive.spec.ts
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, NgZone, PLATFORM_ID } from '@angular/core';
import { SmartCxHeaderDirective } from './smart-cx-header.directive';

@Component({
  selector: 'app-test-header',
  standalone: true,
  imports: [SmartCxHeaderDirective],
  template: `<cx-header id="cx-header">Test Header</cx-header>`,
})
class TestComponent {}

describe('SmartCxHeaderDirective', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let headerElement: HTMLElement;
  let directive: SmartCxHeaderDirective;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SmartCxHeaderDirective, TestComponent],
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' }, // Simulate browser platform
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    headerElement = fixture.nativeElement.querySelector('cx-header');
    fixture.detectChanges();

    directive = fixture.debugElement.children[0]
      .injector.get(SmartCxHeaderDirective);
  });

  it('should create the directive', () => {
    expect(directive).toBeTruthy();
  });

  it('should setup header styles on init', () => {
    expect(headerElement.style.position).toBe('sticky');
    expect(headerElement.style.top).toBe('0px');
    expect(headerElement.style.zIndex).toBe('1020');
    expect(headerElement.style.transform).toBe('translateY(0%)');
  });

  it('should enable transition on header', () => {
    expect(headerElement.style.transition).toContain('transform');
    expect(headerElement.style.transition).toContain('0.3s');
  });

  it('should set willChange for performance', () => {
    expect(headerElement.style.willChange).toBe('transform');
  });

  it('should handle scroll-to-top (Y=0) correctly', (done) => {
    // Simulate scroll to top
    window.scrollY = 0;
    window.dispatchEvent(new Event('scroll'));

    setTimeout(() => {
      expect(headerElement.style.transform).toBe('translateY(0%)');
      done();
    }, 50);
  });

  it('should hide header on scroll down', (done) => {
    // Simulate initial scroll
    Object.defineProperty(window, 'scrollY', {
      writable: true,
      configurable: true,
      value: 100,
    });
    window.dispatchEvent(new Event('scroll'));

    // Further scroll down
    (window as any).scrollY = 200;
    window.dispatchEvent(new Event('scroll'));

    setTimeout(() => {
      expect(headerElement.style.transform).toBe('translateY(-100%)');
      done();
    }, 50);
  });

  it('should show header on scroll up', (done) => {
    // Simulate scroll down first
    Object.defineProperty(window, 'scrollY', {
      writable: true,
      configurable: true,
      value: 200,
    });
    window.dispatchEvent(new Event('scroll'));

    // Then scroll up
    (window as any).scrollY = 100;
    window.dispatchEvent(new Event('scroll'));

    setTimeout(() => {
      expect(headerElement.style.transform).toBe('translateY(0%)');
      done();
    }, 50);
  });

  afterEach(() => {
    fixture.destroy();
  });
});
