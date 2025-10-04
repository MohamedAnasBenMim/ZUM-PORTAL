import { Component, OnInit } from '@angular/core';
import { getClient, routes } from 'src/app/core/core.index';
import { CustomerService } from '../services/customer.service';
import { MatTableDataSource } from '@angular/material/table';
import { AuthService } from '../../authentication/services/auth.service';

@Component({
  selector: 'app-customers-page',
  templateUrl: './customers-page.component.html',
  styleUrls: ['./customers-page.component.scss']
})
export class CustomersPageComponent implements OnInit{
  public routes = routes;
  public clientsData: any;
  selectedCustomer: any;
  dataSource!: MatTableDataSource<getClient>;
  searchCustomerName:any;
  role:any;
  
  constructor(private customerService:CustomerService,private authService:AuthService) {}

  ngOnInit():void{
    this.getCustomers();
    this.role=this.authService.getUser().role.name;
  }

  getCustomers(){
    this.customerService.getCustomers().subscribe((res)=>{
      this.clientsData=res;
      this.dataSource = new MatTableDataSource<any>(this.clientsData);
    })
  }

  passCustomerData(customer:any){
    this.selectedCustomer=customer;
  }
  handleFormSubmission() {
    this.getCustomers();
  }
  
  public searchData(clientName: string): void {
    const lowerCaseSearchTerm = clientName.trim().toLowerCase();
    if (lowerCaseSearchTerm === '') {
      this.clientsData = this.dataSource.filteredData;
    } else {
      this.clientsData = this.dataSource.filteredData.filter(client => 
        Object.values(client).some(value => 
          value !== null && value.toString().toLowerCase().includes(lowerCaseSearchTerm)
        )
      );
    }
  }

}
