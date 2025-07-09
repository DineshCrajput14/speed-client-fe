import { Component,Input, OnInit,output ,EventEmitter,OnChanges,SimpleChange} from '@angular/core';

@Component({
  selector: 'app-add-cast',
  standalone:true,
  imports: [],
  templateUrl: './add-cast.component.html',
})
export class AddCastComponent implements OnInit {

  @Input() cast: any = { CastID: null, CastName: '' };

  ngOnInit(): void {
    
  }

}
