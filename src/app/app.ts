import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterOutlet} from '@angular/router';
import {Footer} from './components/footer/footer';
import {Navbar} from './components/navbar/navbar';
import {ContentProtection} from './services/content-protection';
import {MapsLoaderService} from './services/maps-loader';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer, MatIconModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly mapsLoader = inject(MapsLoaderService);
  readonly protection = inject(ContentProtection);
}
