package com.novahamo.certiflow.controller;

import com.novahamo.certiflow.dto.SettingsDtos.SettingsResponse;
import com.novahamo.certiflow.dto.SettingsDtos.SettingsUpdateRequest;
import com.novahamo.certiflow.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService service;

    public SettingsController(SettingsService service) {
        this.service = service;
    }

    @GetMapping
    public SettingsResponse get() {
        return service.getSettings();
    }

    @PutMapping
    public SettingsResponse update(@Valid @RequestBody SettingsUpdateRequest body) {
        return service.updateSettings(body);
    }
}
