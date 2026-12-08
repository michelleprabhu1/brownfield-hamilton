import { NgModule } from '@angular/core';
import { OrganizationUserRegistrationModule } from "@spartacus/organization/user-registration";

// NOTE: CDCB2BRegisterModule (@spartacus/cdc/organization/user-registration) is intentionally
// NOT imported here. It overrides UserRegistrationFormService with a CDC (Gigya) SDK-backed
// implementation whose registerUser() waits on cdcJSService.didLoad() before doing anything —
// but CDC is not configured in this project (see cdc-feature.module.ts), so that script never
// loads and the registration call hangs forever with no error. Re-add only once CDC is actually
// configured and enabled.
@NgModule({
  declarations: [],
  imports: [
    OrganizationUserRegistrationModule
  ]
})
export class OrganizationUserRegistrationWrapperModule { }
