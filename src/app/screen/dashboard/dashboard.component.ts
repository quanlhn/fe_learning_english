import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgxPaginationModule } from 'ngx-pagination';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RemoveVietnameseDiacritics } from '../../lib/pipes/removeVietnameseDiacritics';
import { RoleConfig } from '../../core/config/role.config';
import { SelectComponent } from '../../lib/ui/select/select.component';
import { ToggleComponent } from '../../lib/ui/toggle/toggle.component';
import { SearchSelectComponent } from '../../lib/ui/search-select/search-select.component';
import { TabComponent, TabItem } from '../../lib/ui/tabs/tabs.component';
import { InputDateComponent } from '../../lib/ui/input-date/input-date.component';
import { InputError } from '../../common/models/form-error.model';
import { FormValidate } from '../../common/constants/enum/form-validate';
import { SelectOption } from '../../common/models/select-option';
import { InputPasswordComponent } from '../../lib/ui/input-password/input-password.component';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  imports: [
    CommonModule,
    TranslateModule,
    NgxPaginationModule,
    FormsModule,
    ReactiveFormsModule,
    SelectComponent,
    ToggleComponent,
    SearchSelectComponent,
    TabComponent,
    InputDateComponent,
    InputPasswordComponent
  ],
  providers: [
    RemoveVietnameseDiacritics,
  ]
})
export class DashboardComponent implements OnInit {

  form!: FormGroup;
  checked = false;

  selectOptions: SelectOption<string>[] = [
    { label: 'Option 1', value: 'option1' },
    { label: 'Option 2', value: 'option2' },
    { label: 'Option 3', value: 'option3' },
  ]

  selectErrors: InputError[] = [
    {
      key: FormValidate.REQUIRED,
      message: 'validators.required'
    }
  ]

  isFormSubmitted = false;

  currentTabId = 'tab1'
  tabs: TabItem[] = [
    { id: 'tab1', label: 'Tab 1' },
    { id: 'tab2', label: 'Tab 2' },
    { id: 'tab3', label: 'Tab 3' },
    { id: 'tab4', label: 'Tab 4' },
    { id: 'tab5', label: 'Tab 5' },
    { id: 'tab6', label: 'Tab 6' },
    { id: 'tab7', label: 'Tab 7' },
    { id: 'tab8', label: 'Tab 8' },
    { id: 'tab9', label: 'Tab 9' },
  ]

  constructor(
    private fb: FormBuilder,
    public roleConfig: RoleConfig
  ) {}


  ngOnInit(): void {
    this.form = this.fb.group({
      input: this.fb.control('', [Validators.required]),
      password: this.fb.control('', [Validators.required]),
      select: this.fb.control(null, [Validators.required]),
      search_select: this.fb.control(null, [Validators.required]),
      toggle: this.fb.control(true),
      birthday: this.fb.control(true, [Validators.required]),
    });
  }

  submitForm() {
    this.isFormSubmitted = true;
    console.log(this.form.value);
  }

  onChangeToggle() {
    console.log(this.checked)
  }

  onTabChange(tabid: string) {
    this.currentTabId = tabid
  }

}