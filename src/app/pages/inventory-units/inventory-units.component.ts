import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
@Component({
  selector: 'app-units',
  standalone: true,
  imports: [],
  templateUrl: './inventory-units.component.html',
  styleUrl: './inventory-units.component.css'
})
export class InventoryUnitsComponent implements OnInit{


  constructor(
    private title: Title
  ){}

   ngOnInit() {
    this.title.setTitle('Districts | SFS');
    // this.getStates();
  }

}
