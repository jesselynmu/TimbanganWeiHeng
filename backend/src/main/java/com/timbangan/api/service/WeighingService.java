package com.timbangan.api.service;

import com.timbangan.api.dto.PageResponse;
import com.timbangan.api.dto.WeighingRequest;
import com.timbangan.api.dto.WeighingResponse;
import com.timbangan.api.entity.Role;
import com.timbangan.api.entity.User;
import com.timbangan.api.entity.Weighing;
import com.timbangan.api.exception.BadRequestException;
import com.timbangan.api.exception.InvalidCredentialsException;
import com.timbangan.api.exception.NotFoundException;
import com.timbangan.api.repository.UserRepository;
import com.timbangan.api.repository.WeighingRepository;
import com.timbangan.api.security.AuthUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

@Service
public class WeighingService {

    private static final int MAX_PAGE_SIZE = 100;
    /** Toleransi jam browser yang lebih cepat dari server. */
    private static final Duration MAX_CLOCK_SKEW = Duration.ofMinutes(5);
    private static final Sort NEWEST_FIRST =
            Sort.by(Sort.Direction.DESC, "weighedAt").and(Sort.by(Sort.Direction.DESC, "id"));

    private final WeighingRepository weighingRepository;
    private final UserRepository userRepository;
    private final ZoneId zone;

    public WeighingService(WeighingRepository weighingRepository, UserRepository userRepository,
                           @Value("${app.timezone}") String timezone) {
        this.weighingRepository = weighingRepository;
        this.userRepository = userRepository;
        this.zone = ZoneId.of(timezone);
    }

    /**
     * Menyimpan hasil penimbangan. Berat dalam gram dihitung di sini, bukan dipercaya dari client.
     *
     * @throws BadRequestException jika waktu penimbangan terlalu jauh di masa depan
     */
    @Transactional
    public WeighingResponse create(AuthUser authUser, WeighingRequest req) {
        // Kolom DATETIME tanpa pecahan detik: dipotong ke detik agar tidak dibulatkan naik oleh MySQL.
        Instant now = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        if (req.weighedAt().isAfter(now.plus(MAX_CLOCK_SKEW))) {
            throw new BadRequestException("Waktu penimbangan tidak valid (di masa depan)");
        }

        User user = userRepository.findById(authUser.id())
                .orElseThrow(InvalidCredentialsException::new);

        Weighing weighing = new Weighing(
                user,
                req.weightValue(),
                req.unit(),
                WeightConverter.toGrams(req.weightValue(), req.unit()),
                req.batteryLevel(),
                req.rawPacket().toUpperCase(),
                blankToNull(req.batchLabel()),
                blankToNull(req.note()),
                req.weighedAt().truncatedTo(ChronoUnit.SECONDS),
                now);

        return WeighingResponse.from(weighingRepository.save(weighing));
    }

    /**
     * Riwayat penimbangan, terbaru dulu. ADMIN melihat semua, PETUGAS hanya miliknya.
     *
     * @param from tanggal awal (inklusif, waktu lokal app.timezone), boleh null
     * @param to   tanggal akhir (inklusif), boleh null
     */
    @Transactional(readOnly = true)
    public PageResponse<WeighingResponse> list(AuthUser authUser, LocalDate from, LocalDate to,
                                               int page, int size) {
        if (from != null && to != null && to.isBefore(from)) {
            throw new BadRequestException("Tanggal akhir tidak boleh sebelum tanggal awal");
        }
        Instant fromInstant = from == null ? Instant.EPOCH : from.atStartOfDay(zone).toInstant();
        Instant toInstant = to == null
                ? Instant.now().plus(1, ChronoUnit.DAYS)
                : to.plusDays(1).atStartOfDay(zone).toInstant();

        Pageable pageable = PageRequest.of(Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE), NEWEST_FIRST);

        Page<Weighing> result = authUser.role() == Role.ADMIN
                ? weighingRepository.search(fromInstant, toInstant, pageable)
                : weighingRepository.searchByUser(authUser.id(), fromInstant, toInstant, pageable);

        return PageResponse.from(result.map(WeighingResponse::from));
    }

    @Transactional(readOnly = true)
    public WeighingResponse get(AuthUser authUser, Long id) {
        return WeighingResponse.from(findVisible(authUser, id));
    }

    /** Soft delete: baris tetap ada di database dengan deleted_at terisi. */
    @Transactional
    public void delete(AuthUser authUser, Long id) {
        findVisible(authUser, id).markDeleted(Instant.now().truncatedTo(ChronoUnit.SECONDS));
    }

    /**
     * Data milik orang lain dijawab "tidak ditemukan" (404) agar keberadaannya tidak bocor.
     * ADMIN boleh melihat semua.
     */
    private Weighing findVisible(AuthUser authUser, Long id) {
        Weighing weighing = weighingRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new NotFoundException("Data penimbangan tidak ditemukan"));
        boolean owner = weighing.getUser().getId().equals(authUser.id());
        if (authUser.role() != Role.ADMIN && !owner) {
            throw new NotFoundException("Data penimbangan tidak ditemukan");
        }
        return weighing;
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}