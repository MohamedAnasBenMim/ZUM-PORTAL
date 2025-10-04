import { Component, OnInit } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { routes } from 'src/app/core/core.index';
import { TimesheetService } from '../../services/timesheet.service';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/feature-module/authentication/services/auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';

import { ProjectService } from '../../../projects/services/project.service';
import { ModalService } from 'src/app/Common/commonservices/modal.service';

@Component({
  selector: 'app-timesheet-list',
  templateUrl: './timesheet-list.component.html',
  styleUrls: ['./timesheet-list.component.scss']
})
export class TimesheetListComponent implements OnInit {
  public lstTimesheet: Array<any> = [];
  public filteredTimesheet: Array<any> = [];
  public routes = routes;
  selectedFile: File | undefined;
  id: any;
  employeeId: any;
  editTimesheetForm!: FormGroup;
  editTimesheet: any;
  months: string[] = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  years: any[] = [];
  employees: any[] = [];
  selectedEmployee: any;
  selectedMonth: any;
  selectedYear: any;
  currentYear = new Date().getFullYear();
  currentMonth = ((new Date().getMonth() + 1) < 9 ? '0' + (new Date().getMonth() + 1) : (new Date().getMonth() + 1).toString())
  project: any;
  role: any;

  constructor(private AR: ActivatedRoute, private timesheetService: TimesheetService,
    private authService: AuthService, private formBuilder: FormBuilder, private toaster: ToasterService, private service: ProjectService, private model: ModalService) { }



  ngOnInit(): void {
    this.id = this.AR.snapshot.paramMap.get("id")
    this.employeeId = this.authService.getUser().id;
    this.role = this.authService.getUser().role.name;
    this.editTimesheetForm = this.formBuilder.group({
      id: '',
      employee: this.employeeId,
      project: this.id,
      description: ["", Validators.required],
      date: ['', Validators.required],
      location: ['Zum-it Office', Validators.required],
      site: ['TN', Validators.required],
      billablehours: ['8', Validators.required],
      notbillablehours: ['0', Validators.required]
    })
    this.setYears();
    this.selectedMonth = this.currentMonth;
    this.selectedYear = this.currentYear;
    this.service.getProjectById(this.id).subscribe((res) => {
      this.project = res;
    });
    this.getProjectEmployees(this.id);
  };

  ngOnChanges(): void {
    if (this.editTimesheet) {
      this.editTimesheetForm.patchValue({
        id: this.editTimesheet.id,
        date: this.editTimesheet.date,
        location: this.editTimesheet.location,
        site: this.editTimesheet.site,
        description: this.editTimesheet.description,
        billablehours: parseInt(this.editTimesheet.billablehours),
        notbillablehours: parseInt(this.editTimesheet.notbillablehours),
      });

    }

  };
  setYears() {
    for (let year = 2020; year <= this.currentYear; year++) {
      this.years.push(year);
    }
  };
  getProjectEmployees(projectId: any) {
    this.timesheetService.getEmployeesByProjectId(projectId).subscribe((res) => {
      this.employees = res;
      this.selectedEmployee = res[0].id;

      this.getTableData();
    })
  }


  /*  -----------                  Lister et chercher timesheet                    ----------- */
  public getTableData(): void {
    this.timesheetService.getFiltredTimesheets(this.id, this.selectedEmployee, this.selectedMonth, this.selectedYear)
      .subscribe(
        (res: any) => {
          this.lstTimesheet = res;
        },
        (error) => {
          this.toaster.typeError(error.error, "Error")
        })
  };

  calculateTotalBillableHours(): number {
    return this.lstTimesheet.reduce((total, item) => total + item.billablehours, 0);
  };
  calculateTotalNotBillableHours(): number {
    return this.lstTimesheet.reduce((total, item) => total + item.notbillablehours, 0);
  };
  public sortData(sort: Sort) {
    const data = this.lstTimesheet.slice();
    if (!sort.active || sort.direction === '') {
      this.lstTimesheet = data;
    } else {
      this.lstTimesheet = data.sort((a: any, b: any) => {
        const aValue = (a as any)[sort.active];
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  };

  updateTimesheet() {
    if (!(this.editTimesheetForm.valid)) {
      return
    }
    else {
      this.timesheetService.editTimesheet(this.editTimesheetForm.value).subscribe((res) => {
        this.getTableData();
        this.toaster.typeSuccess("Timesheet Edited", "Success")
        this.model.closeModel('edit_todaywork');
      },
        (error) => {
          this.model.closeModel('edit_todaywork');
        })
    }
  };
  deleteTimesheet() {
    this.timesheetService.deleteTimesheet(this.editTimesheet.id).subscribe((res) => {
      this.getTableData();
      this.toaster.typeSuccess("Timesheet Deleted", "Success")
      this.model.closeModel('delete_workdetail');
    },
      (error) => {
        this.model.closeModel('delete_workdetail');
      })
  };

  capitalizeFirstLetter(content: String) {
    return content.charAt(0).toUpperCase() + content.slice(1);
  }


  downloadTimesheets() {
    this.timesheetService.exportTimesheet(this.id, this.lstTimesheet, this.employees.filter(employee => employee.id == this.selectedEmployee)[0], this.selectedMonth, this.selectedYear);
  };

  onFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    const file: File = (target.files as FileList)[0];
    this.selectedFile = file;
    target.value = '';
  };

  importfiles() {
    if (this.selectedFile != undefined) {
      const formData = new FormData()
      formData.append('file', this.selectedFile)
      this.timesheetService.importTimesheet(formData).subscribe((res) => {
        this.getTableData();
        this.toaster.typeSuccess("Data Imported", "Success")
        this.model.closeModel('add_files');
      },
        (error) => {
          this.model.closeModel('add_files');
        })
    }

  };

  resetForm() {
    this.selectedFile = undefined;
  };

  openEditModal(timesheet: any) {
    this.editTimesheet = timesheet;
    this.ngOnChanges();
  };


}

