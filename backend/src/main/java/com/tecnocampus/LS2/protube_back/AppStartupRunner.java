package com.tecnocampus.LS2.protube_back;

import com.tecnocampus.LS2.protube_back.services.VideoCatalogImportService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class AppStartupRunner implements ApplicationRunner {
    private static final Logger LOG =
            LoggerFactory.getLogger(AppStartupRunner.class);

    private final Boolean loadInitialData;
    private final VideoCatalogImportService videoCatalogImportService;

    public AppStartupRunner(Environment env, VideoCatalogImportService videoCatalogImportService) {
        loadInitialData = env.getProperty("pro_tube.load_initial_data", Boolean.class, false);
        this.videoCatalogImportService = videoCatalogImportService;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (Boolean.TRUE.equals(loadInitialData)) {
            LOG.info("Synchronizing videos with their channels");
            videoCatalogImportService.synchronizeVideosWithChannels();
        }
    }
}
