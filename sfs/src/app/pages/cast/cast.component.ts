import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { GlobalService } from '../../utils/services/global.service';
import { CommonModule } from '@angular/common';
import { AddCastComponent } from './add-cast/add-cast.component';
import { FormControl, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cast',
  imports: [CommonModule,AddCastComponent,FormsModule],
  templateUrl: './cast.component.html',
  styleUrl: './cast.component.css'
})
export class CastComponent implements OnInit{
castData: any[]=[];
showAddCastForm =false;
companyID : number = 0;
castID : number = 0;
isEditMode = false;
selectedCast : any = null;
constructor(private http: HttpClient,private globalservice :GlobalService,private router :Router){}

ngOnInit(): void {
  this.companyID= Number(this.globalservice.getCompanyID())||0;
  
  setTimeout(()=>{
    if (this.companyID > 0 ){
      this.loadAllCastData();
    }else{
      console.log("Invalid Company ID",this.companyID);
    }
  })
}

loadAllCastData(){

}

exitComponent()
{
  this.router.navigate(['']);  // Redirects to home
}

onCastAdded(){

}

openModal(cast :any, editMode:boolean){

  
}

}
// openModal(cast :any, editMode:boolean){
//   // this.selectedCast=cast ?{...cast} : {cast :null},castname :''}
//   this.selectedCity= city ? { ...city } : { CityID: null, CityName: '' }; 

// }
