package com.jyk.pool;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jyk.model.Problem;

import java.io.InputStream;
import java.util.Collections;
import java.util.List;

/**
 * Loads the curated problem pool from {@code problems.json} on the classpath.
 */
public final class ProblemPool {

    private static final String RESOURCE_PATH = "/problems.json";
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private static List<Problem> cached;

    private ProblemPool() {}

    /**
     * Loads the problem pool. Result is cached after the first call.
     *
     * @return unmodifiable list of all problems
     * @throws IllegalStateException if the resource cannot be found or parsed
     */
    public static List<Problem> load() {
        if (cached != null) {
            return cached;
        }
        try (InputStream is = ProblemPool.class.getResourceAsStream(RESOURCE_PATH)) {
            if (is == null) {
                throw new IllegalStateException(
                    RESOURCE_PATH + " not found on classpath. " +
                    "Make sure src/main/resources/problems.json exists."
                );
            }
            List<Problem> list = MAPPER.readValue(is, new TypeReference<List<Problem>>() {});
            cached = Collections.unmodifiableList(list);
            return cached;
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to load problem pool from " + RESOURCE_PATH, e);
        }
    }
}
