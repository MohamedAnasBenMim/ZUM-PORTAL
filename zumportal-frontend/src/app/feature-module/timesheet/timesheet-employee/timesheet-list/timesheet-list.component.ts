import { Component, OnInit, ViewChild } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { routes } from 'src/app/core/core.index';
import { TimesheetService } from '../../services/timesheet.service';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/feature-module/authentication/services/auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { ModalService } from 'src/app/Common/commonservices/modal.service';
import { ProjectService } from 'src/app/feature-module/projects/services/project.service';


@Component({
  selector: 'app-timesheet-list',
  templateUrl: './timesheet-list.component.html',
  styleUrls: ['./timesheet-list.component.scss']
})
export class TimesheetListComponent implements OnInit {
  public lstTimesheet: Array<any> = [];
  public filteredTimesheet: Array<any> = [];
  public searchDataValue = '';
  dataSource!: MatTableDataSource<any>;
  public routes = routes;
  id: any;
  employeeId: any;
  addTimesheetForm!: FormGroup;
  editTimesheetForm!: FormGroup;
  error: Boolean = false;
  today = new Date;
  editTimesheet: any;
  months: string[] = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  years: any[] = [];
  employees: any[] = [];
  selectedMonth: any;
  selectedYear: any;
  selectedEmployee: any;
  currentYear = new Date().getFullYear();
  currentMonth = ((new Date().getMonth() + 1) < 9 ? '0' + (new Date().getMonth() + 1) : (new Date().getMonth() + 1).toString());
  project: any;
  role: any;

  constructor(private AR: ActivatedRoute, private timesheetService: TimesheetService, private modal: ModalService, private service: ProjectService,
    private authService: AuthService, private formBuilder: FormBuilder, private toaster: ToasterService) { }

  ngOnInit(): void {
    this.id = this.AR.snapshot.paramMap.get("id")
    this.employeeId = this.authService.getUser().id
    this.role = this.authService.getUser().role.name;
    this.addTimesheetForm = this.formBuilder.group({
      employee: this.employeeId,
      project: this.id,
      description: ["", Validators.required],
      date: [this.today, Validators.required],
      location: ['Zum-it Office', Validators.required],
      site: ['TN', Validators.required],
      billablehours: ['8', Validators.required],
      notbillablehours: ['0', Validators.required]
    })
    this.editTimesheetForm = this.formBuilder.group({
      id: '',
      employee: this.employeeId,
      project: this.id,
      description: ["", Validators.required],
      date: [this.today, Validators.required],
      location: ['Zum-it Office', Validators.required],
      site: ['TN', Validators.required],
      billablehours: ['8', Validators.required],
      notbillablehours: ['0', Validators.required]
    })
    this.selectedEmployee = this.employeeId;
    this.selectedMonth = this.currentMonth;
    this.selectedYear = this.currentYear;
    this.setYears();
    this.service.getProjectById(this.id).subscribe((res) => {
      this.project = res;
    });
    this.getProjectEmployees(this.id);
  }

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
  }

  // ------------------------------------------ Lister Timesheet ------------------------------------ //
  setYears() {
    const currentYear = new Date().getFullYear();
    for (let year = 2020; year <= currentYear; year++) {
      this.years.push(year);
    }
  }
  getProjectEmployees(projectId: any) {
    this.timesheetService.getEmployeesByProjectId(projectId).subscribe((res) => {
      this.employees = res;
      this.getTableData();
    }
    )
  }
  public getTableData(): void {
    this.timesheetService.getFiltredTimesheets(this.id, this.selectedEmployee, this.selectedMonth, this.selectedYear)
      .subscribe(
        (res: any) => {
          this.lstTimesheet = res;
        },
        (error) => {
          this.toaster.typeError(error.error, "Error")
        });
  }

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
  }
  calculateTotalBillableHours(): number {
    return this.lstTimesheet.reduce((total, item) => total + item.billablehours, 0);
  }
  calculateTotalNotBillableHours(): number {
    return this.lstTimesheet.reduce((total, item) => total + item.notbillablehours, 0);
  }

  addTimesheet() {
    if (!(this.addTimesheetForm.valid)) {
      return
    }
    else {
      const dateValue = this.modal.formatDate(this.addTimesheetForm.value.date)

      this.addTimesheetForm.value.date = dateValue;
      this.timesheetService.addTimesheet(this.addTimesheetForm.value).subscribe((res) => {
        this.getTableData();
        this.toaster.typeSuccess("Timesheet Added", "Sucess")
        this.modal.closeModel('add_todaywork');
        this.addTimesheetForm.patchValue(
          {
            description: "",
            date: this.today,
            location: 'Zum-it Office',
            site: 'TN',
            billablehours: '8',
            notbillablehours: '0'
          }
        );
      },
        (error) => {
          if (error.error) {
            this.error = true
          }
          else {
            this.modal.closeModel('add_todaywork');
          }
        })
    }

  }
  updateTimesheet() {
    if (!(this.editTimesheetForm.valid)) {
      return
    }
    else {

      // this.editTimesheetForm.value.tasks = this.tasks;
      this.timesheetService.editTimesheet(this.editTimesheetForm.value).subscribe((res) => {
        this.getTableData();
        this.toaster.typeSuccess("Timesheet Edited", "Sucess")
        this.modal.closeModel('edit_todaywork');
      },
        (error) => {
          this.modal.closeModel('edit_todaywork');
        })
    }
  }
  deleteTimesheet() {
    this.timesheetService.deleteTimesheet(this.editTimesheet.id).subscribe((res) => {
      this.getTableData();
      this.resetForm();
      this.toaster.typeSuccess("Timesheet Deleted", "Sucess")
      this.modal.closeModel('delete_workdetail');
    },
      (error) => {
        this.modal.closeModel('delete_workdetail');
      })
  }
  downloadTimesheets() {
    this.timesheetService.exportTimesheet(this.id, this.lstTimesheet, this.employees.filter(employee => employee.id == this.selectedEmployee)[0], this.selectedMonth, this.selectedYear);
  }
  resetForm() {
    // this.tasks = [];
    this.error = false
  }
  openEditModal(timesheet: any) {
    this.editTimesheet = timesheet;
    this.ngOnChanges();
  }
}