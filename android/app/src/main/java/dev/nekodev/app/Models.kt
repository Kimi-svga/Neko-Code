package dev.nekodev.app

data class Repo(
    val fullName: String,
    val owner: String,
    val name: String,
    val defaultBranch: String,
)

data class RepoFile(val path: String)
