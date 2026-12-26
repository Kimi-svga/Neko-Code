package dev.nekodev.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.EditText
import android.widget.ListView
import android.widget.Spinner
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONArray

class RepoActivity : AppCompatActivity() {
    private lateinit var api: GitHubApi
    private lateinit var titleView: TextView
    private lateinit var status: TextView
    private lateinit var listView: ListView
    private lateinit var branchSpinner: Spinner
    private lateinit var branchInput: EditText
    private lateinit var createBranchButton: Button
    private lateinit var backButton: Button
    private var repos = listOf<Repo>()
    private var files = listOf<RepoFile>()
    private var selectedRepo: Repo? = null
    private var currentBranch: String? = null
    private var loadedBranch: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val token = TokenStore(this).githubToken
        if (token.isNullOrEmpty()) {
            finish()
            return
        }
        api = GitHubApi(token)

        val layout = screenLayout()
        titleView = layout.addTitle("Репозитории")
        status = layout.addStatus("Загрузка репозиториев...")
        branchSpinner = layout.addSpinner()
        branchSpinner.visibility = View.GONE
        branchSpinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(
                parent: AdapterView<*>?,
                view: View?,
                position: Int,
                id: Long,
            ) {
                currentBranch = branchSpinner.selectedItem?.toString()
                loadFiles()
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }
        branchInput = layout.addInput("Название новой ветки")
        branchInput.visibility = View.GONE
        createBranchButton = layout.addButton("Создать ветку") { createBranch() }
        createBranchButton.visibility = View.GONE
        backButton = layout.addButton("Назад к репозиториям") { showRepos() }
        backButton.visibility = View.GONE
        listView = layout.addList()
        listView.setOnItemClickListener { _, _, position, _ ->
            val repo = selectedRepo
            if (repo == null) {
                selectRepo(repos[position])
            } else {
                val branch = branchSpinner.selectedItem?.toString() ?: repo.defaultBranch
                openEditor(files[position], branch)
            }
        }
        setContentView(layout)
        loadRepos()
    }

    private fun showRepos() {
        selectedRepo = null
        currentBranch = null
        loadedBranch = null
        titleView.text = "Репозитории"
        branchSpinner.visibility = View.GONE
        branchInput.visibility = View.GONE
        createBranchButton.visibility = View.GONE
        backButton.visibility = View.GONE
        loadRepos()
    }

    private fun loadRepos() {
        status.text = "Загрузка репозиториев..."
        api.get("/api/github/repos") { response ->
            runOnUiThread {
                if (response.code !in 200..299) {
                    showError(response)
                    return@runOnUiThread
                }
                val array = JSONArray(response.body)
                val items = mutableListOf<Repo>()
                for (index in 0 until array.length()) {
                    val item = array.getJSONObject(index)
                    items += Repo(
                        fullName = item.getString("full_name"),
                        owner = item.getJSONObject("owner").getString("login"),
                        name = item.getString("name"),
                        defaultBranch = item.optString("default_branch", "main"),
                    )
                }
                repos = items
                listView.adapter = ArrayAdapter(
                    this,
                    android.R.layout.simple_list_item_1,
                    repos.map { it.fullName },
                )
                status.text = "Выбери репозиторий"
            }
        }
    }

    private fun selectRepo(repo: Repo) {
        selectedRepo = repo
        currentBranch = repo.defaultBranch
        loadedBranch = null
        titleView.text = repo.fullName
        branchSpinner.visibility = View.VISIBLE
        branchInput.visibility = View.VISIBLE
        createBranchButton.visibility = View.VISIBLE
        backButton.visibility = View.VISIBLE
        loadBranches()
    }

    private fun loadBranches(preferredBranch: String? = null) {
        val repo = selectedRepo ?: return
        api.get("/api/github/repos/${repo.owner}/${repo.name}/branches") { response ->
            runOnUiThread {
                if (response.code !in 200..299) {
                    showError(response)
                    return@runOnUiThread
                }
                val array = JSONArray(response.body)
                val names = mutableListOf<String>()
                for (index in 0 until array.length()) {
                    names += array.getJSONObject(index).getString("name")
                }
                val branchToSelect = preferredBranch ?: repo.defaultBranch
                currentBranch = branchToSelect
                val adapter = ArrayAdapter(
                    this,
                    android.R.layout.simple_spinner_item,
                    names,
                )
                adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
                branchSpinner.adapter = adapter
                val index = names.indexOf(branchToSelect).coerceAtLeast(0)
                branchSpinner.setSelection(index)
                currentBranch = branchSpinner.selectedItem?.toString() ?: branchToSelect
                loadFiles()
            }
        }
    }

    private fun loadFiles() {
        val repo = selectedRepo ?: return
        val branch = currentBranch ?: repo.defaultBranch
        if (loadedBranch == branch) return
        loadedBranch = branch
        status.text = "Загрузка файлов..."
        api.get("/api/github/repos/${repo.owner}/${repo.name}/tree?branch=${Uri.encode(branch)}") { response ->
            runOnUiThread {
                if (response.code !in 200..299) {
                    loadedBranch = null
                    showError(response)
                    return@runOnUiThread
                }
                val array = JSONArray(response.body)
                val items = mutableListOf<RepoFile>()
                for (index in 0 until array.length()) {
                    items += RepoFile(array.getJSONObject(index).getString("path"))
                }
                files = items
                listView.adapter = ArrayAdapter(
                    this,
                    android.R.layout.simple_list_item_1,
                    files.map { it.path },
                )
                status.text = "${files.size} файлов · $branch"
            }
        }
    }

    private fun createBranch() {
        val repo = selectedRepo ?: return
        val branch = branchInput.text.toString().trim()
        if (branch.isEmpty()) {
            status.text = "Введи название ветки"
            return
        }
        createBranchButton.isEnabled = false
        api.post(
            "/api/github/repos/${repo.owner}/${repo.name}/branches",
            org.json.JSONObject()
                .put("branch", branch)
                .put("base", repo.defaultBranch),
        ) { response ->
            runOnUiThread {
                createBranchButton.isEnabled = true
                if (response.code !in 200..299) {
                    showError(response)
                    return@runOnUiThread
                }
                branchInput.text.clear()
                status.text = "Ветка $branch создана"
                loadBranches(branch)
            }
        }
    }

    private fun openEditor(file: RepoFile, branch: String) {
        val repo = selectedRepo ?: return
        startActivity(
            Intent(this, EditorActivity::class.java).apply {
                putExtra("owner", repo.owner)
                putExtra("repo", repo.name)
                putExtra("branch", branch)
                putExtra("base_branch", repo.defaultBranch)
                putExtra("path", file.path)
            },
        )
    }

    private fun showError(response: ApiResponse) {
        status.text = "Ошибка (${response.code})"
    }
}
