function handleOpenURL(url) {
    setTimeout(function() {
        console.log(`TestApp, handleOpenURL: initiate Adjust.processDeeplink, with URL = ${url}`);
        var adjustDeeplink = new AdjustDeeplink(url);
        Adjust.processDeeplink(adjustDeeplink);
    }, 0);
}

var app = {
    initialize: function() {
        // lets the stylesheet tell the platforms apart, see the safe area notes in index.css
        document.documentElement.classList.add(cordova.platformId);
        document.addEventListener('deviceready', this.onDeviceReady.bind(this), false);
    },

    onDeviceReady: function() {
        Adjust.getSdkVersion(function(sdkVersion) {
            var urlOverwrite = "";
            var ipAddress = "192.168.21.203";
            if (device.platform === "Android") {
                urlOverwrite = "https://" + ipAddress + ":8443";
            } else if (device.platform === "iOS") {
                urlOverwrite = "http://" + ipAddress + ":8080";
            }
            var controlUrl = "ws://" + ipAddress + ":1987";

            document.getElementById('platform').textContent = device.platform;
            document.getElementById('testUrl').textContent = urlOverwrite;
            document.getElementById('controlUrl').textContent = controlUrl;
            document.getElementById('status').textContent = 'Test session is running';

            var commandExecutor = new CommandExecutor(urlOverwrite);
            // AdjustTest.addTestDirectory('purchase-verification');

            AdjustTest.startTestSession(urlOverwrite, controlUrl, sdkVersion, function(json) {
                var commandDict = JSON.parse(json);
                var className = commandDict['className'];
                var functionName = commandDict['functionName'];
                var params = commandDict['params'];
                var order = commandDict['order'];
                commandExecutor.scheduleCommand(className, functionName, params, order);
            });
        });
    },

    didLaunchAppFromLink: function(eventData) {
        console.log(`TestApp, didLaunchAppFromLink: initiate Adjust.processDeeplink, with URL = ${eventData.url}`);
        Adjust.processDeeplink(eventData.url);
    },

};

app.initialize();
