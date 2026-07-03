package com.jyk.model;

/**
 * LeetCode problem data model.
 *
 * @param id             LeetCode problem number
 * @param title          English display title
 * @param titleCn        Chinese display title
 * @param titleSlug      URL slug
 * @param difficulty     "Easy" | "Medium" | "Hard"
 * @param topic          primary topic tag
 * @param source         "hot100" | "top150"
 * @param descriptionCn  Chinese problem description (brief)
 * @param starterCode    Java starter code template
 * @param testCases      example test cases (input → expected output)
 * @param hint           解题思路提示 (1-2 sentences)
 */
public record Problem(
    int id,
    String title,
    String titleCn,
    String titleSlug,
    String difficulty,
    String topic,
    String source,
    String descriptionCn,
    String starterCode,
    String testCases,
    String hint
) {
    public String url() {
        return "https://leetcode.com/problems/" + titleSlug + "/";
    }

    public String urlCn() {
        return "https://leetcode.cn/problems/" + titleSlug + "/";
    }

    public boolean isHot100() {
        return "hot100".equals(source);
    }
}
