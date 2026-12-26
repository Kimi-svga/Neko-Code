package dev.nekodev.app

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.activity.result.contract.ActivityResultContracts
import org.json.JSONObject

class EditorActivity : AppCompatActivity() {
    private lateinit var api: GitHubApi
    private lateinit var pathView: TextView
    private lateinit var status: TextView
    private lateinit var editor: EditText
    private lateinit var commitInput: EditText
    private lateinit var saveButton: Button
    private lateinit var prButton: Button
    private var owner: String = ""
    private var repo: String = ""
    private var branch: String = ""
    private var baseBranch: String = ""
    private var path: String = ""
    private var fileSha: String = ""
    private val createLocalFile = registerForActivityResult(
        ActivityResultContracts.CreateDocument("text/plain"),
    ) { uri ->
        if (uri == null) return@registerForActivityResult
        try {
            val output = contentResolver.openOutputStream(uri)
            if (output == null) {
                status.text = "Не удалось открыть локальный файл"
                return@registerForActivityResult
            }
            output.use {
                it.write(editor.text.toString().toByteArray(Charsets.UTF_8))
            }
            status.text = "Локальная копия сохранена"
        } catch (_: Exception) {
            status.text = "Не удалось сохранить локально"
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val token = TokenStore(this).githubToken
        owner = intent.getStringExtra("owner") ?: ""
        repo = intent.getStringExtra("repo") ?: ""
        branch = intent.getStringExtra("branch") ?: ""
        baseBranch = intent.getStringExtra("base_branch") ?: "main"
        path = intent.getStringExtra("path") ?: ""
        if (token.isNullOrEmpty() || owner.isEmpty() || repo.isEmpty() || path.isEmpty()) {
            finish()
            return
        }
        api = GitHubApi(token)

        val layout = screenLayout()
        pathView = layout.addTitle(path)
        status = layout.addStatus("Загрузка файла...")
        editor = layout.addInput("", multiLine = true, weight = 1f)
        commitInput = layout.addInput("Сообщение коммита")
        saveButton = layout.addButton("Сохранить и закоммитить") { saveFile() }
        layout.addButton("Сохранить локально") {
            createLocalFile.launch(path.substringAfterLast('/').ifEmpty { "neko.txt" })
        }
        prButton = layout.addButton("Создать PR") { createPr() }
        setContentView(layout)
        pathView.text = "$path · $branch"
        loadFile()
    }

    private fun loadFile() {
        api.get(
            "/api/github/repos/$owner/$repo/contents/${encodePath(path)}?ref=${Uri.encode(branch)}",
        ) { response ->
            runOnUiThread {
                if (response.code !in 200..299) {
                    showError(response)
                    return@runOnUiThread
                }
                val data = JSONObject(response.body)
                fileSha = data.optString("sha")
                val content = data.optString("content")
                try {
                    editor.setText(String(Base64.decode(content, Base64.DEFAULT), Charsets.UTF_8))
                    status.text = "Файл загружен · $branch"
                } catch (_: IllegalArgumentException) {
                    status.text = "Не удалось декодировать файл"
                }
            }
        }
    }

    private fun saveFile() {
        val message = commitInput.text.toString().trim()
            .ifEmpty { "Update $path from NekoDev Android" }
        saveButton.isEnabled = false
        val body = JSONObject()
            .put("content", editor.text.toString())
            .put("message", message)
            .put("sha", fileSha)
            .put("branch", branch)
        api.put("/api/github/repos/$owner/$repo/contents/${encodePath(path)}", body) { response ->
            runOnUiThread {
                saveButton.isEnabled = true
                if (response.code !in 200..299) {
                    showError(response)
                    return@runOnUiThread
                }
                val data = JSONObject(response.body)
                fileSha = data.getJSONObject("content").optString("sha", fileSha)
                status.text = "Коммит сохранён"
            }
        }
    }

    private fun createPr() {
        if (branch == baseBranch) {
            status.text = "Сначала создай отдельную ветку"
            return
        }
        val title = commitInput.text.toString().trim().ifEmpty { "Update $path" }
        prButton.isEnabled = false
        val body = JSONObject()
            .put("title", title)
            .put("head", branch)
            .put("base", baseBranch)
            .put("body", "Created from NekoDev Android")
        api.post("/api/github/repos/$owner/$repo/pulls", body) { response ->
            runOnUiThread {
                prButton.isEnabled = true
                if (response.code !in 200..299) {
                    showError(response)
                    return@runOnUiThread
                }
                val data = JSONObject(response.body)
                val url = data.optString("html_url")
                status.text = "PR создан: $url"
                if (url.isNotEmpty()) {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    } catch (_: ActivityNotFoundException) {
                        status.text = "PR создан, но браузер не открылся"
                    }
                }
            }
        }
    }

    private fun encodePath(value: String): String =
        value.split('/').joinToString("/") { Uri.encode(it) }

    private fun showError(response: ApiResponse) {
        status.text = "Ошибка (${response.code})"
    }
}
