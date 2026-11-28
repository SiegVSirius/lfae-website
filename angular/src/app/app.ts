import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'lfae-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {}
