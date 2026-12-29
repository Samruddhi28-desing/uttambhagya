import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {Footer} from './components/footer/footer';
import {Navbar} from './components/navbar/navbar';
import {MapsLoaderService} from './services/maps-loader';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly mapsLoader = inject(MapsLoaderService);
}
