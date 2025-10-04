import { Component, OnInit } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { getProjects, routes, pageSelection, ProjectStatus } from 'src/app/core/core.index';
import { ProjectService } from '../services/project.service';
import { common } from 'src/app/Common/common';
import { AuthService } from '../../authentication/services/auth.service';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss']
})
export class ProjectListComponent implements OnInit {
  projects: Array<any> = [];
  public searchDataValue = '';
  dataSource!: MatTableDataSource<getProjects>;
  public routes = routes;
  private allProjects: any[] = [];
  private displayedProjects: any[] = [];
  selectedProject: any;
  projectId: any;
  searchProject: any;
  image = common.profileImage
  connectedUser: any;
  // pagination variables

  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;

  constructor(private authService: AuthService, private service: ProjectService) { }

  ngOnInit(): void {
    this.getTableData();
    this.projects.sort((a, b) => {
      if (a.status === 'Active' && b.status !== 'Active') {
        return -1;
      } else if (a.status !== 'Active' && b.status === 'Active') {
        return 1;
      } else if (a.status === 'Active' && b.status === 'Active') {
        return a.name.localeCompare(b.name);
      } else {
        return 0;
      }
    });
  }

  updateStatus(id: any, status: string): void {
    this.service.updateStatus(id, status).subscribe(response => {
      this.getTableData();
    });
  }

  private getTableData(): void {
    this.projects = [];
    this.serialNumberArray = [];
    this.connectedUser = this.authService.getUser();

    this.service.getAllProjects().subscribe((res: any[]) => {
      const userRole = this.connectedUser.role?.name;
      const userId = this.connectedUser.id;

      let filteredProjects: any[] = [];
      if (userRole === 'Simple User') {
        filteredProjects = res.filter(project =>
          project.assigned_to.some((user: any) => user.id === userId)
        );
      } else if (userRole === 'Scrum Master') {
        filteredProjects = res.filter(project =>
          project.scrum_master && project.scrum_master.id === userId
        );
      } else if (userRole === 'Project Manager') {
        filteredProjects = res.filter(project =>
          project.project_manager && project.project_manager.id === userId
        );
      } else {
        filteredProjects = res;
      }

      this.allProjects = [...filteredProjects];
      this.applySearchAndSort();
    });
  }

  private applySearchAndSort(): void {
    let workingData = [...this.allProjects];
    if (this.searchProject && this.searchProject.trim() !== '') {
      const lowerCaseSearchTerm = this.searchProject.trim().toLowerCase();
      workingData = workingData.filter(project => {
        return Object.values(project).some(value => {
          return value !== null && value?.toString().toLowerCase().includes(lowerCaseSearchTerm);
        }) ||
          project.customer &&
          project.customer.name.toString().toLowerCase().includes(lowerCaseSearchTerm);
      });
    }

    this.totalData = workingData.length;
    this.applyPagination(workingData);
    this.dataSource = new MatTableDataSource<any>(this.displayedProjects);
    this.calculateTotalPages(this.totalData, this.pageSize);
  }

  private applyPagination(data: any[]): void {
    this.displayedProjects = [];
    this.serialNumberArray = [];

    data.forEach((project: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && index < this.skip + this.pageSize) {
        project.Projectid = serialNumber;
        this.displayedProjects.push(project);
        this.serialNumberArray.push(serialNumber);
      }
    });

    this.projects = this.displayedProjects;
  }

  sortData(event: Sort): void {
    if (!event.active || event.direction === '') {
      this.applySearchAndSort();
      return;
    }

    let workingData = [...this.allProjects];

    if (this.searchProject && this.searchProject.trim() !== '') {
      const lowerCaseSearchTerm = this.searchProject.trim().toLowerCase();
      workingData = workingData.filter(project => {
        return Object.values(project).some(value => {
          return value !== null && value?.toString().toLowerCase().includes(lowerCaseSearchTerm);
        }) ||
          project.customer &&
          project.customer.name.toString().toLowerCase().includes(lowerCaseSearchTerm);
      });
    }

    const statusOrder: Record<ProjectStatus, number> = {
      Active: 1,
      Suspended: 2,
      Completed: 3,
      Paused: 4
    };

    if (event.active === 'status') {
      workingData.sort((a: { status: ProjectStatus }, b: { status: ProjectStatus }) => {
        const aValue = statusOrder[a.status];
        const bValue = statusOrder[b.status];
        return (aValue - bValue) * (event.direction === 'asc' ? 1 : -1);
      });
    } else {

      workingData.sort((a: any, b: any) => {
        const aValue = a[event.active];
        const bValue = b[event.active];

        if (aValue < bValue) {
          return event.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return event.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    this.totalData = workingData.length;
    this.applyPagination(workingData);
    this.dataSource = new MatTableDataSource<any>(this.displayedProjects);
    this.calculateTotalPages(this.totalData, this.pageSize);
  }

  public searchData(): void {
    this.currentPage = 1;
    this.pageIndex = 0;
    this.skip = 0;
    this.applySearchAndSort();
  }

  public getMoreData(event: string): void {
    if (event === 'next') {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.skip = this.pageSize * this.pageIndex;
    } else if (event === 'previous') {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.skip = this.pageSize * this.pageIndex;
    }
    this.applySearchAndSort();
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.pageIndex = pageNumber - 1;
    this.skip = this.pageSize * this.pageIndex;
    this.applySearchAndSort();
  }

  public changePageSize(): void {
    this.pageSelection = [];
    this.skip = 0;
    this.currentPage = 1;
    this.pageIndex = 0;

    this.applySearchAndSort();
  }

  private calculateTotalPages(totalData: number, pageSize: number): void {
    this.pageNumberArray = [];
    this.totalPages = totalData / pageSize;
    if (this.totalPages % 1 !== 0) {
      this.totalPages = Math.trunc(this.totalPages + 1);
    }
    for (let i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
    }
  }

  passProjectData(project: any) {
    this.selectedProject = project;
  }

  handleFormSubmission() {
    this.getTableData();
  }

}
