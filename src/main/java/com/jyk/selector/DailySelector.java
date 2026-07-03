package com.jyk.selector;

import com.jyk.model.Problem;

import java.time.LocalDate;
import java.util.*;

/**
 * Deterministic daily problem selector.
 * <p>
 * Selection strategy:
 * <ol>
 *   <li>From Hot 100: 1 Hard + 3 Easy/Medium</li>
 *   <li>From Top 150: 1 (any difficulty)</li>
 * </ol>
 * Uses the current date as a random seed for reproducibility.
 */
public final class DailySelector {

    private static final int COUNT = 5;

    private DailySelector() {}

    /**
     * Selects exactly 5 problems for today with the configured distribution.
     *
     * @param pool the full problem pool (must have enough problems in each category)
     * @return 5 problems for today
     */
    public static List<Problem> selectToday(List<Problem> pool) {
        long baseSeed = LocalDate.now().toEpochDay();

        // Partition by source
        List<Problem> hot100 = pool.stream().filter(Problem::isHot100).toList();
        List<Problem> top150 = pool.stream().filter(p -> !p.isHot100()).toList();

        // Hot 100: partition by difficulty
        List<Problem> hotHard = new ArrayList<>();
        List<Problem> hotEasyMedium = new ArrayList<>();
        for (Problem p : hot100) {
            if ("Hard".equals(p.difficulty())) {
                hotHard.add(p);
            } else {
                hotEasyMedium.add(p);
            }
        }

        // Validate pool sizes
        if (hotHard.isEmpty()) {
            throw new IllegalStateException("Hot 100 pool has no Hard problems");
        }
        if (hotEasyMedium.size() < 3) {
            throw new IllegalStateException(
                "Hot 100 pool needs at least 3 Easy/Medium problems, got " + hotEasyMedium.size()
            );
        }
        if (top150.isEmpty()) {
            throw new IllegalStateException("Top 150 pool is empty");
        }

        List<Problem> result = new ArrayList<>(COUNT);

        // 1. Hot 100: 1 Hard (seed = baseSeed)
        result.add(selectOne(hotHard, baseSeed));

        // 2. Hot 100: 3 Easy/Medium (seed = baseSeed + 1)
        result.addAll(select(hotEasyMedium, 3, baseSeed + 1));

        // 3. Top 150: 1 (seed = baseSeed + 2)
        result.add(selectOne(top150, baseSeed + 2));

        return result;
    }

    /** Select one problem with given seed. */
    private static Problem selectOne(List<Problem> list, long seed) {
        Random rng = new Random(seed);
        return list.get(rng.nextInt(list.size()));
    }

    /** Select count problems via partial Fisher-Yates. */
    private static List<Problem> select(List<Problem> list, int count, long seed) {
        List<Integer> indices = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) indices.add(i);

        Random rng = new Random(seed);
        for (int i = 0; i < count; i++) {
            int j = i + rng.nextInt(indices.size() - i);
            Collections.swap(indices, i, j);
        }

        List<Problem> result = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            result.add(list.get(indices.get(i)));
        }
        return result;
    }
}
