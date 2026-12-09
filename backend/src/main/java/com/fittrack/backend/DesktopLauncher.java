// backend/src/main/java/com/fittrack/backend/DesktopLauncher.java
package com.fittrack.backend;

import me.friwi.jcefmaven.CefAppBuilder;
import org.cef.CefApp;
import org.cef.CefClient;
import org.cef.browser.CefBrowser;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;

import javax.swing.*;
import java.awt.*;
import java.awt.event.WindowAdapter;
import java.awt.event.WindowEvent;
import java.io.File;
import java.net.Socket;

public class DesktopLauncher {

    private static final String APP_URL = "http://localhost:8080";

    public static void main(String[] args) throws Exception {
        System.setProperty("java.net.preferIPv4Stack", "true");
        System.setProperty("java.net.useSystemProxies", "true");

        // 1. Start Spring Boot with Swing/AWT enabled (headless = false)
        ConfigurableApplicationContext context = new SpringApplicationBuilder(BackendApplication.class)
                .headless(false)
                .run(args);

        waitForServer("localhost", 8080);

        // 2. Initialize JCEF (downloads native Chromium bundle into ./jcef-bundle on first run)
        CefAppBuilder builder = new CefAppBuilder();
        builder.setInstallDir(new File("jcef-bundle"));
        builder.getCefSettings().windowless_rendering_enabled = false;

        builder.setProgressHandler((state, percent) ->
                System.out.println("JCEF Setup: " + state + " (" + Math.round(percent) + "%)"));

        CefApp cefApp = builder.build();
        CefClient client = cefApp.createClient();
        CefBrowser browser = client.createBrowser(APP_URL, false, false);

        // 3. Embed JCEF browser inside a JFrame
        SwingUtilities.invokeLater(() -> {
            JFrame frame = new JFrame("FitTrack — Gym Management System");
            frame.setDefaultCloseOperation(WindowConstants.DO_NOTHING_ON_CLOSE);
            frame.setSize(1280, 820);
            frame.setMinimumSize(new Dimension(1024, 680));
            frame.setLocationRelativeTo(null);
            frame.getContentPane().add(browser.getUIComponent(), BorderLayout.CENTER);

            frame.addWindowListener(new WindowAdapter() {
                @Override
                public void windowClosing(WindowEvent e) {
                    cefApp.dispose();
                    context.close();
                    frame.dispose();
                    System.exit(0);
                }
            });

            frame.setVisible(true);
        });
    }

    private static void waitForServer(String host, int port) throws InterruptedException {
        for (int i = 0; i < 40; i++) {
            try (Socket ignored = new Socket(host, port)) {
                return;
            } catch (Exception e) {
                Thread.sleep(250);
            }
        }
    }
}