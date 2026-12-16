import { Component, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { IonApp, IonContent } from '@ionic/angular';
import { Adjust } from '@awesome-cordova-plugins/adjust/ngx';

import { CommandExecutor, CommandParams } from './command-executor';
import { adjustTest } from './test-plugin';

// address of the machine that runs the test server
const TEST_SERVER_IP = '192.168.21.203';

interface TestCommand {
  className: string;
  functionName: string;
  params: CommandParams;
  order: number;
}

@Component({
  selector: 'app-root',
  imports: [IonApp, IonContent],
  // same look as the test apps of the other Adjust SDKs
  template: `
    <ion-app>
      <ion-content>
        <div class="screen">
          <header class="toolbar">
            <h1 class="toolbar-title">Adjust Test App</h1>
          </header>
          <main class="content">
            <div class="app-icon">&#129514;</div>
            <h2 class="title">Test Session</h2>
            <p class="description">{{ status() }}</p>
            <div class="info-card">
              <p class="info-title">Connection Info</p>
              <p class="info-row"><span class="info-label">Platform:</span><span class="info-value">{{ platform }}</span></p>
              <p class="info-row"><span class="info-label">Test URL:</span><span class="info-value">{{ baseUrl }}</span></p>
              <p class="info-row"><span class="info-label">Control URL:</span><span class="info-value">{{ controlUrl }}</span></p>
            </div>
          </main>
        </div>
      </ion-content>
    </ion-app>
  `,
  styles: `
    .screen {
      display: flex;
      flex-direction: column;
      min-height: 100%;
      background: linear-gradient(#1b2951, #2a3a5c);
      color: #ffffff;
    }

    .toolbar {
      display: flex;
      align-items: center;
      justify-content: center;
      height: calc(56px + var(--ion-safe-area-top, 0px));
      padding-top: var(--ion-safe-area-top, 0px);
      background: #1b2951;
    }

    .toolbar-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }

    .content {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px 24px calc(24px + var(--ion-safe-area-bottom, 0px));
    }

    .app-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 80px;
      height: 80px;
      margin-bottom: 32px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.1);
      font-size: 40px;
    }

    .title {
      margin: 0 0 8px;
      font-size: 28px;
      font-weight: bold;
    }

    .description {
      margin: 0 0 40px;
      color: rgba(255, 255, 255, 0.8);
      font-size: 16px;
      text-align: center;
    }

    .info-card {
      align-self: stretch;
      padding: 16px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.1);
    }

    .info-title {
      margin: 0 0 8px;
      color: rgba(255, 255, 255, 0.9);
      font-size: 14px;
      font-weight: 600;
    }

    .info-row {
      display: flex;
      margin: 0;
      padding: 2px 0;
      font-size: 12px;
    }

    .info-label {
      width: 90px;
      color: rgba(255, 255, 255, 0.6);
    }

    .info-value {
      flex: 1;
      color: rgba(255, 255, 255, 0.8);
      word-break: break-all;
    }
  `,
})
export class AppComponent {
  protected readonly status = signal('Waiting for the device to be ready...');
  protected readonly platform = Capacitor.getPlatform() === 'android' ? 'Android' : 'iOS';
  protected readonly baseUrl =
    Capacitor.getPlatform() === 'android' ? `https://${TEST_SERVER_IP}:8443` : `http://${TEST_SERVER_IP}:8080`;
  protected readonly controlUrl = `ws://${TEST_SERVER_IP}:1987`;

  constructor(private adjust: Adjust) {
    // the plugins can be called once Cordova reports that the device is ready
    document.addEventListener('deviceready', () => this.startTestSession(), false);
  }

  private startTestSession(): void {
    this.adjust.getSdkVersion().then((sdkVersion) => {
      const commandExecutor = new CommandExecutor(this.adjust, this.baseUrl);
      // adjustTest().addTestDirectory('purchase-verification');

      this.status.set('Test session is running');
      adjustTest().startTestSession(this.baseUrl, this.controlUrl, sdkVersion ?? '', (json) => {
        const command = JSON.parse(json) as TestCommand;
        commandExecutor.scheduleCommand(command.className, command.functionName, command.params, command.order);
      });
    });
  }
}
