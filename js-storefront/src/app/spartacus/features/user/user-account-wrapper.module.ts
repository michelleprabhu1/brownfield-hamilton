import { NgModule } from '@angular/core';
import { provideConfig } from '@spartacus/core';
import { UserAccountModule } from "@spartacus/user/account";
import { UserAccountAdapter, UserAccountCoreModule } from '@spartacus/user/account/core';
import { defaultOccUserAccountConfig, OccUserAccountAdapter, UserAccountOccModule } from '@spartacus/user/account/occ';

@NgModule({
  declarations: [],
  imports: [
    UserAccountModule,
    UserAccountOccModule,
    UserAccountCoreModule
  ],
  providers: [
    provideConfig(defaultOccUserAccountConfig),
     { provide: UserAccountAdapter, useClass: OccUserAccountAdapter },
  ]
})
export class UserAccountWrapperModule { }
