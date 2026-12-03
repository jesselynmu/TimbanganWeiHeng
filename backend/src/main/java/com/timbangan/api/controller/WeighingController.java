package com.timbangan.api.controller;

import com.timbangan.api.dto.PageResponse;
import com.timbangan.api.dto.WeighingRequest;
import com.timbangan.api.dto.WeighingResponse;
import com.timbangan.api.security.AuthUser;
import com.timbangan.api.service.WeighingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/weighings")
public class WeighingController {

    private final WeighingService weighingService;

    public WeighingController(WeighingService weighingService) {
        this.weighingService = weighingService;
    }

    /** Menyimpan hasil penimbangan oleh pengguna yang sedang login. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WeighingResponse create(@AuthenticationPrincipal AuthUser user,
                                   @Valid @RequestBody WeighingRequest request) {
        return weighingService.create(user, request);
    }

    /** Riwayat penimbangan dengan filter tanggal (yyyy-MM-dd) dan paging. */
    @GetMapping
    public PageResponse<WeighingResponse> list(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return weighingService.list(user, from, to, page, size);
    }

    @GetMapping("/{id}")
    public WeighingResponse get(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return weighingService.get(user, id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        weighingService.delete(user, id);
    }
}