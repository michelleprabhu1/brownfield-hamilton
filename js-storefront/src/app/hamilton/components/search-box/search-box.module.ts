import { NgModule } from '@angular/core';
import { HamiltonSearchBoxComponent } from './search-box.component';
import { CmsComponentData } from '@spartacus/storefront';
import { CommonModule } from '@angular/common';

/**
 * Hamilton SearchBox Module
 * 
 * Exports the custom HamiltonSearchBoxComponent which provides a
 * collapsible search box that:
 * - Shows only search icon by default
 * - Expands on icon click
 * - Closes on outside click
 * - Maintains Spartacus SearchBox functionality
 */
@NgModule({
  imports: [CommonModule, HamiltonSearchBoxComponent],
  exports: [HamiltonSearchBoxComponent],
})
export class HamiltonSearchBoxModule {}
