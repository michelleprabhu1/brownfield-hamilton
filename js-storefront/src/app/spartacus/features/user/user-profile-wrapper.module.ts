import { NgModule } from '@angular/core';
import { ClientAuthenticationTokenService, provideConfig } from '@spartacus/core';
import { UserProfileModule } from "@spartacus/user/profile";
import { defaultOccUserProfileConfig, OccUserProfileAdapter, UserProfileOccModule } from '@spartacus/user/profile/occ';
import { UserProfileAdapter, UserProfileCoreModule } from '@spartacus/user/profile/core';

@NgModule({
  declarations: [],
  imports: [
    UserProfileModule,
     UserProfileCoreModule,
     UserProfileOccModule
  ],
  providers: [
    provideConfig(defaultOccUserProfileConfig),
        { provide: UserProfileAdapter, useClass: OccUserProfileAdapter },
    { provide: ClientAuthenticationTokenService, useClass: ClientAuthenticationTokenService }
  ]
})
export class UserProfileWrapperModule { }
