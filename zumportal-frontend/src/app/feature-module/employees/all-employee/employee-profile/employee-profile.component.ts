import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, RequiredValidator, Validators } from '@angular/forms';
import { routes } from 'src/app/core/core.index';
import { UserService } from '../../services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ProjectService } from 'src/app/feature-module/projects/services/project.service';
import { common } from 'src/app/Common/common';
import { ModalService } from 'src/app/Common/commonservices/modal.service';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from 'src/app/feature-module/authentication/services/auth.service';
import * as bootstrap from 'bootstrap';
import { Editor, schema, toHTML, Toolbar } from 'ngx-editor';
import { CvService } from '../../services/cv.service';


@Component({
  selector: 'app-employee-profile',
  templateUrl: './employee-profile.component.html',
  styleUrls: ['./employee-profile.component.scss'],
})
export class EmployeeProfileComponent implements OnInit, OnChanges {
  skillsList: any[] = [];
  languageList: any[] = [];
  certificationList: any[] = [];
  trainingList: any[] = [];
  educationList: any[] = [];
  experienceList: any[] = [];
  digitalcompetenciesList: any[] = [];
  experienceAvailable: boolean = false;
  profileSummaryText: string = '';

  datepickerOpen: boolean = false;
  fb: any;
  role: any;
  cancelEditing() {
    throw new Error('Method not implemented.');
  }
  onAddEducation() {
    throw new Error('Method not implemented.');
  }
  tempEducation: any;
  isEditingEducation: any;
  saveEducation() {
    throw new Error('Method not implemented.');
  }
  onDeleteEducation() {
    throw new Error('Method not implemented.');
  }
  format(arg0: string) {
    throw new Error('Method not implemented.');
  }
  showSuccessAlert: boolean = false;
  showErrorAlert: boolean = false;
  selectedList14: any[] = [];
  public routes = routes;
  bsValue = new Date();
  @Input() selectedUser: any;
  projects: any[] = [];
  id: any;
  public addEmployeeForm!: FormGroup;
  editProfileInfo !: FormGroup;
  summaryForm !: FormGroup;
  selectedFile!: File;
  imagePreviewUrl: any;
  image: any;
  errorMessage: string = '';
  showFullDescription = false;
  imageProfile = common.profileImage;
  projectDescriptionsVisibility: { [key: number]: boolean } = {};
  assets: any[] = [];
  searchTerm: string = '';
  assetType: string = '';
  userAssets: any[] = [];
  selectedAssetTypes: string[] = [];
  selectedAsset: any = [];
  assetselected: any;
  selectedAssetIds: any[] = [];
  selectedAssetDetails: any;
  addAssetForm!: FormGroup;
  assetTypes: string[] = [];
  editAssetForm!: FormGroup;
  connectedUser: any;
  isEditing: any;
  profileSummary: string = "please provide a concise overview of your professional background,carrer objectives and key qualifications";
  experiencetext: string = " background,carrer objectives and key qualifications";
  editProfileSummary: string = '';
  editExperience: string = '';
  skillsForm !: FormGroup;
  digitalComptenciesForm !: FormGroup;
  languageForm !: FormGroup;
  languages: string[] = [];
  languageslevel: string[] = [];
  certificationForm !: FormGroup;
  certificationissuedby: string[] = [];
  trainingForm !: FormGroup;
  trainingProvider: string[] = [];
  educationForm !: FormGroup;
  experienceForm !: FormGroup;



  editor_profile_summary: Editor = new Editor(

  );
  editor_experience: Editor = new Editor(

  );

  editor_description: Editor = new Editor({
    content: '',
    history: true,
    keyboardShortcuts: true,
    inputRules: false,
    plugins: [],
    nodeViews: {},
    attributes: {
      spellcheck: 'true',
      translate: 'no',
      style: 'min-height: 300px;'
    },
    linkValidationPattern: 'https?://.+',
  });

  constructor(private formBuilder: FormBuilder, private service: UserService, private model: ModalService,
    private activatedRoute: ActivatedRoute, private datePipe: DatePipe, private toaster: ToasterService,
    private projectService: ProjectService, private router: Router, private authService: AuthService, private cvService: CvService) { }




  toolbar: Toolbar = [
    ['bold', 'italic', 'underline', 'bullet_list']
  ];


  ngOnInit() {

    this.connectedUser = this.authService.getUser();
    this.initializeForms();
    this.activatedRoute.paramMap.subscribe(params => {
      this.id = params.get('id');
      if (this.id) {
        this.getEmployeeDetails();
        this.fetchUserAssets();
        this.loadProjects(this.id);
        this.getSummary();
        this.getUserSkill();
        this.getDigitalCompetencie();
        this.getCvLanguage();
        this.getLanguages();
        this.getLanguageslevel();
        this.getCvCertification();
        this.getCvTraining();
        this.getCvEducation();
        this.getCvExperience();
      } else {
        this.router.navigate([]);
      }
    });
    this.fetchAssetTypes();

    this.editProfileInfo = this.formBuilder.group({
      profileSummary: [''],
      projectTitle: [''],
      companyName: [''],
      location: [''],
      projectName: [''],
      industry: [''],
      currentPosition: [false],
      startDate: [''],
      description: [''],
    });

    this.summaryForm = this.formBuilder.group({
      summary: ["", Validators.required],

    })
    this.skillsForm = this.formBuilder.group({
      skill: ["", Validators.required],

    })
    this.digitalComptenciesForm = this.formBuilder.group({
      competencie: ["", Validators.required],

    })
    this.certificationForm = this.formBuilder.group({
      name: ["", Validators.required],
      issued_by: ["", Validators.required],
      issue_date:["", Validators.required],

    })
    this.languageForm = this.formBuilder.group({
      language: ["", Validators.required],
      language_level: ["", Validators.required],

    })

    this.trainingForm = this.formBuilder.group({
      training_name: ["", Validators.required],
      provider: ["", Validators.required],
      start_date: ["", Validators.required],
      end_date: ["", Validators.required],

    })

    this.educationForm = this.formBuilder.group({
      degree: ["", Validators.required],
      field_of_study: ["", Validators.required],
      institution: ["", Validators.required],
      start_date: ["", Validators.required],
      end_date: ["", Validators.required],
    })

    this.experienceForm = this.formBuilder.group({
      company: ["", Validators.required],
      country: ["", Validators.required],
      customer: ["", Validators.required],
      project: ["", Validators.required],
      position: ["", Validators.required],
      industry: ["", Validators.required],
      description: ["", Validators.required],
      start_date: ["", Validators.required],
      end_date: ["", Validators.required],
    })

  }

  // Extract form initialization to a separate method
  private initializeForms() {
    this.addEmployeeForm = this.formBuilder.group({
      client: ['', Validators.required]
    });

    this.addAssetForm = this.formBuilder.group({
      asset: ['', Validators.required],
      serial_number: ['', Validators.required],
      brand: ['', Validators.required],
      vendor: ['', Validators.required],
      cost: ['', Validators.required]
    });

    this.editAssetForm = this.formBuilder.group({
      asset: ['', Validators.required],
      serial_number: ['', Validators.required],
      brand: ['', Validators.required],
      vendor: ['', Validators.required],
      cost: ['', Validators.required]
    });

    this.editProfileInfo = this.formBuilder.group({
      firstname: ['', Validators.required],
      lastname: ['', Validators.required],
      birthday_date: [''],
      gender: [''],
      address: [''],
      role: ['', Validators.required],
      position: [''],
      joining_date: ['', Validators.required],
      tel: ['', Validators.pattern(/^[0-9]+$/)],
      email: ['', Validators.required],
      id_card: [''],
      passport_no: [''],
      passport_exp_date: [''],
      nationality: [''],
      social_security_number: [''],
      current_type_of_contract: [''],
      current_salary: [''],
      marital_status: [''],
      status: [''],
      bank_name: [''],
      rib: ['']
    });
  }



  ngOnChanges(changes: SimpleChanges): void {
    this.getEmployeeDetails();
    if (changes['selectedUser'] && changes['selectedUser'].currentValue) {
      const userId = changes['selectedUser'].currentValue.id;
      this.loadProjects(userId);
    }
  }
  fetchUserAssets() {
    this.service.getUserAssets(this.id).subscribe(
      (assets: any[]) => {
        this.selectedAsset = assets;
        this.initializeForm();
      }
    );
  }

  loadProjects(userId: any) {
    this.projectService.getProjectsByUser(userId).subscribe(
      (projects: any[]) => {
        this.projects = projects;
      }
    );
  }

  getEmployeeDetails() {
    this.service.getUserDetails(this.id).subscribe(
      (employeeDetails) => {
        this.selectedUser = employeeDetails;
        this.initializeForm();
      }
    );
  }

  initializeForm() {

    const birthdayDate = this.selectedUser?.birthday_date ? new Date(this.selectedUser.birthday_date) : '';
    const joiningDate = new Date(this.selectedUser?.joining_date);
    const passportExpDate = this.selectedUser?.passport_exp_date ? new Date(this.selectedUser.passport_exp_date) : '';

    if (this.selectedUser) {
      this.editProfileInfo.patchValue({
        profile_photo: this.selectedUser?.profile_photo,
        firstname: this.selectedUser?.firstname,
        lastname: this.selectedUser?.lastname,
        birthday_date: birthdayDate,
        gender: this.selectedUser?.gender,
        address: this.selectedUser?.address,
        role: this.selectedUser?.role,
        position: this.selectedUser?.position,
        joining_date: joiningDate,
        tel: this.selectedUser?.tel,
        email: this.selectedUser?.email,
        id_card: this.selectedUser?.id_card,
        passport_no: this.selectedUser?.passport_no,
        passport_exp_date: passportExpDate,
        nationality: this.selectedUser?.nationality,
        social_security_number: this.selectedUser?.social_security_number,
        current_type_of_contract: this.selectedUser?.current_type_of_contract,
        current_salary: this.selectedUser?.current_salary,
        marital_status: this.selectedUser?.marital_status,
        status: this.selectedUser?.status,
        bank_name: this.selectedUser?.bank_name,
        rib: this.selectedUser?.rib
      });

      const isManager = ['Talent Manager', 'Resource Manager'].includes(this.connectedUser.role?.name);
      const isSelf = this.selectedUser?.id === this.connectedUser?.id;
      const hasBirthday = this.selectedUser?.birthday_date !== null;

      if (!isManager && hasBirthday && isSelf) {
        this.editProfileInfo.get("birthday_date")?.disable();
      } else {
        this.editProfileInfo.get("birthday_date")?.enable();
      }

      if (!isManager) {
        this.editProfileInfo.get("joining_date")?.disable();
      } else {
        this.editProfileInfo.get("joining_date")?.enable(); // <- Added missing ()
      }
    }

    if (this.selectedAsset) {
      this.editAssetForm.patchValue({
        asset: this.assetselected?.asset,
        serial_number: this.assetselected?.serial_number,
        brand: this.assetselected?.brand,
        vendor: this.assetselected?.vendor,
        cost: this.assetselected?.cost
      });
    }
  }
  experiences: any[] = [];

  updateUser() {

    if (this.editProfileInfo.valid) {
      const newExperience = this.editProfileInfo.value;
      this.experiences.push(newExperience);
      this.experienceAvailable = true;
      this.editProfileInfo.reset(); // optional
    } else {
      console.log("Form is invalid");
    }


    if (this.editProfileInfo.valid && this.id) {
      const birthdayValue = this.editProfileInfo.value.birthday_date;
      const birthDate = birthdayValue ? new Date(birthdayValue) : undefined;
      const joiningDateValue = this.editProfileInfo.value.joining_date;
      const joinDate = joiningDateValue ? new Date(joiningDateValue) : undefined;
      const expiryDateValue = this.editProfileInfo.value.passport_exp_date;
      const expDate = expiryDateValue ? new Date(expiryDateValue) : undefined;

      const formattedBirthDate = birthDate ? this.datePipe.transform(birthDate, 'yyyy-MM-dd') || '' : '';
      const formattedJoinDate = joinDate ? this.datePipe.transform(joinDate, 'yyyy-MM-dd') || '' : '';
      const formattedExpiryDate = expDate ? this.datePipe.transform(expDate, 'yyyy-MM-dd') || '' : '';

      const formData = new FormData();
      formData.append('firstname', this.editProfileInfo.value.firstname);
      formData.append('lastname', this.editProfileInfo.value.lastname);
      formData.append('birthday_date', formattedBirthDate);
      formData.append('email', this.editProfileInfo.value.email);
      formData.append('tel', this.editProfileInfo.value.tel);
      formData.append('joining_date', formattedJoinDate);
      formData.append('address', this.editProfileInfo.value.address);
      if (this.editProfileInfo.value.gender) {
        formData.append('gender', this.editProfileInfo.value.gender);
      }
      formData.append('role', this.editProfileInfo.value.role);
      formData.append('position', this.editProfileInfo.value.position);
      formData.append('id_card', this.editProfileInfo.value.id_card);
      formData.append('passport_no', this.editProfileInfo.value.passport_no);
      formData.append('passport_exp_date', formattedExpiryDate);
      formData.append('nationality', this.editProfileInfo.value.nationality);

      formData.append('social_security_number', this.editProfileInfo.value.social_security_number);
      formData.append('current_type_of_contract', this.editProfileInfo.value.current_type_of_contract);
      formData.append('current_salary', this.editProfileInfo.value.current_salary);
      if (this.editProfileInfo.value.marital_status) {
        formData.append('marital_status', this.editProfileInfo.value.marital_status);
      }
      formData.append('status', this.editProfileInfo.value.status);
      formData.append('bank_name', this.editProfileInfo.value.bank_name);
      formData.append('rib', this.editProfileInfo.value.rib);

      if (this.image != undefined) {
        formData.append('profile_photo', this.image)
      }
      this.service.updateEmployeeDetails(this.id, formData).subscribe({
        next: (res) => {

          if (this.connectedUser?.id == this.id) {

            let hasChanged = false;

            const newFirstname = this.editProfileInfo.value.firstname;
            const newLastname = this.editProfileInfo.value.lastname;
            const newPhoto = res.profile_photo;

            if (this.connectedUser.firstname !== newFirstname) {
              this.connectedUser.firstname = newFirstname;
              hasChanged = true;
            }

            if (this.connectedUser.lastname !== newLastname) {
              this.connectedUser.lastname = newLastname;
              hasChanged = true;
            }

            if (this.connectedUser.profile_photo !== newPhoto) {
              this.connectedUser.profile_photo = newPhoto;
              hasChanged = true;
            }

            if (hasChanged) {
              this.authService.addUserToLocalCache(this.connectedUser);
            }
            if (this.editProfileInfo.valid) {
              this.experienceList.push(this.editProfileInfo.value);
              this.experienceAvailable = true;
              // Optional: close modal manually if needed
              // $('#experiences_modal').modal('hide');
            }
          }
          if (this.editProfileInfo.valid) {
            const experienceData = this.editProfileInfo.value;
            this.experiences.push(experienceData);
            this.experienceAvailable = false;  // Enables edit/delete buttons
            this.editProfileInfo.reset();     // Optional: Clear form
          }
          this.getEmployeeDetails();
          this.toaster.typeSuccess("Profile updated", "Success")
          this.model.closeModel('profile_info');
          this.model.closeModel('personal_info_modal');
          this.model.closeModel('bank_infos');
          this.model.closeModel('emergency_contact_modal');
        },
        error: (error) => {
          this.toaster.typeError("can't update profile", "Error")
          this.model.closeModel('profile_info');
          this.model.closeModel('personal_info_modal');
          this.model.closeModel('bank_infos');
          this.model.closeModel('emergency_contact_modal');
        }

      });
    }
  }
  onImageSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    const file: File = (target.files as FileList)[0];
    this.image = file;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviewUrl = reader.result as string;
        target.value = '';
      };
      reader.readAsDataURL(file);
    }

  }

  reset() {
    this.image = undefined;
    this.imagePreviewUrl = undefined;
    this.errorMessage = "";
    this.addAssetForm.patchValue({
      asset: '',
      serial_number: '',
      brand: '',
      vendor: '',
      cost: ''
    });
    this.addAssetForm.reset();

  }
  getAssetImageUrl(assetType: string): string {
    switch (assetType) {
      case 'Laptop':
        return 'assets/img/laptop.jpg';
      case 'Mouse':
        return 'assets/img/mouse.jpg';
      case 'Phone':
        return 'assets/img/phone.jpg';
      case 'Headset':
        return 'assets/img/headset.jpg';
      case 'SIM Card':
        return 'assets/img/sim-card.jpg';
      // Add more cases for other asset types as needed
      default:
        return 'assets/img/default.jpg'; // Default image URL if asset type is unknown
    }
  }

  passAssetData(asset: any) {
    this.assetselected = asset;
    this.initializeForm();
  }

  addAssetsToUser(): void {
    if (this.addAssetForm.valid) {
      const formData = this.addAssetForm.value;
      const userId = this.id;
      // Call your API service to add assets to the user
      this.service.addAssetsToUser(userId, formData).subscribe(
        (response: any) => {
          this.fetchUserAssets();
          this.reset();
          this.toaster.typeSuccess("Asset added", "Sucess")
          this.model.closeModel('add_asset');
        },
        (error: HttpErrorResponse) => {
          if (error.status == 400) {
            this.errorMessage = "Asset already exists for this user!"
          }
          else {
            this.model.closeModel('add_asset');
          }
        }
      );
    }
  }

  editAsset() {
    if (this.editAssetForm.valid && this.selectedAsset) {
      const assetId = this.assetselected.id;
      const formData = this.editAssetForm.value;
      const userId = this.id;

      this.service.updateAsset(userId, assetId, formData).subscribe(
        (response: any) => {
          this.fetchUserAssets();
          this.toaster.typeSuccess("Asset edited", "Success")
          this.model.closeModel('edit_asset');
        },
        (error: any) => {
          this.model.closeModel('edit_asset');
        }
      );
    }
  }

  deleteAsset() {
    const assetId = this.assetselected.id;
    const userId = this.id;

    this.service.deleteAsset(userId, assetId,).subscribe(
      (response: any) => {
        this.fetchUserAssets();
        this.toaster.typeSuccess("Asset deleted", "Success")
        this.model.closeModel('delete_asset');

      },
      (error: any) => {
        this.model.closeModel('delete_asset');
      }
    );

  }
  fetchAssetTypes(): void {
    this.service.getAssetTypes().subscribe(
      (types: any[]) => {
        this.assetTypes = types.map(type => type[0]);
      }
    );
  }

  showAssetAssignmentDetails(details: any): void {
    this.selectedAssetDetails = this.selectedAssetDetails === details ? null : details;
  }

  //region           CV      // 

  //Profile Summary


  convertHtmlToPlainText(htmlString: string) {
    const tempDivElement = document.createElement("div");
    tempDivElement.innerHTML = htmlString;
    return tempDivElement.textContent || tempDivElement.innerText || "";
  }
  getSummary() {
    this.cvService.getUserSummary(this.id).subscribe(
      (result) => {
        console.log(result);
        if (this.convertHtmlToPlainText(result.summary) == "")
          return
        this.profileSummary = this.convertHtmlToPlainText(result.summary);
        this.summaryForm.get("summary")?.setValue(result.summary);
      }
    );
  }

  updateSummary() {
    if (this.convertHtmlToPlainText(this.summaryForm.get("summary")?.value) !== "") {
      console.log(this.summaryForm.get("summary")?.value);


      this.cvService.updateUserSummary(this.id, this.summaryForm.value).subscribe((result) => {
        this.getSummary();
        this.model.closeModel("profilesummary_modal");
      })
    }
    else {
      this.summaryForm.get("summary")?.setErrors(RequiredValidator)
    }
  }


  //Skill


  addSkill() {
    if (this.skillsForm.valid) {
      this.cvService.addSkill(this.id, this.skillsForm.value).subscribe((result) => {
        this.getUserSkill();
        this.model.closeModel("skills_modal");
      })
    }
  }

  getUserSkill() {
    this.cvService.getUserSkill(this.id).subscribe((res) => {
      this.skillsList = res;
    })
  }

  // digitalCompetencie

  addDigitalCompetencie() {
    if (this.digitalComptenciesForm.valid) {

      this.cvService.addDigitalCompetencie(this.id, this.digitalComptenciesForm.value).subscribe((result) => {
        this.getDigitalCompetencie();
        this.model.closeModel("digitalcompetencies_modal");
      })
    }
  }
  getDigitalCompetencie() {
    this.cvService.getDigitalCompetencie(this.id).subscribe((res) => {
      this.digitalcompetenciesList = res;

    })
  }


  //language

  addLanguage() {
    if (this.languageForm.valid) {


      this.cvService.addLanguage(this.id, this.languageForm.value).subscribe((result) => {
        this.getCvLanguage();
        this.model.closeModel("languages_modal");
      })
    }
  }
  getCvLanguage() {
    this.cvService.getLanguage(this.id).subscribe((res) => {
      this.languageList = res;
    })
  }
  getLanguages() {//***** */
    this.cvService.getSortedLanguageNames().subscribe((res) => {
      this.languages = res;
    })
  }

  getLanguageslevel() {
    this.cvService.getLanguagelevel().subscribe((res) => {
      this.languageslevel = res;
    })
  }


  //certification


  addCertification() {
    if (this.certificationForm.valid) {
      this.certificationForm.value.issue_date = this.model.formatDate(this.certificationForm.value.issue_date);

      this.cvService.addCertification(this.id, this.certificationForm.value).subscribe((result) => {
        this.getCvCertification();
        this.model.closeModel("certification_modal");
      })
    }
  }
  getCvCertification() {
    this.cvService.getCertification(this.id).subscribe((res) => {
      this.certificationList = res;
    })
  }

  // training
  addTraining() {
    if (this.trainingForm.valid) {


      this.trainingForm.value.start_date = this.model.formatDate(this.trainingForm.value.start_date);
      this.trainingForm.value.end_date = this.model.formatDate(this.trainingForm.value.end_date);

      this.cvService.addTraining(this.id, this.trainingForm.value).subscribe((result) => {
        this.getCvTraining();
        this.model.closeModel("training_modal");
      })
    }
  }

  getCvTraining() {
    this.cvService.getTraining(this.id).subscribe((res) => {
      this.trainingList = res;
    })
  }




  //Education

  addEducation() {
    if (this.educationForm.valid) {

      this.educationForm.value.start_date = this.model.formatDate(this.educationForm.value.start_date);
      this.educationForm.value.end_date = this.model.formatDate(this.educationForm.value.end_date);

      this.cvService.addEducation(this.id, this.educationForm.value).subscribe((result) => {
        this.getCvEducation();
        this.model.closeModel("education_modal");
      })
    }
  }

  getCvEducation() {
    this.cvService.getEducation(this.id).subscribe((res) => {
      this.educationList = res;
    })
  }

  // Experience

  addExperience() {
if (this.experienceForm.valid) {

      this.experienceForm.value.start_date = this.model.formatDate(this.experienceForm.value.start_date);
      this.experienceForm.value.end_date = this.model.formatDate(this.experienceForm.value.end_date);


      this.cvService.addExperience(this.id, this.experienceForm.value).subscribe((result) => {
        this.getCvExperience();
        this.model.closeModel("experiences_modal");
      })
    }
  }

getCvExperience() {
    this.cvService.getExperience(this.id).subscribe((res) => {
      this.experienceList = res;
    })
  }



  //region    end       CV      // 
}