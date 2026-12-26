package dev.nekodev.app

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject

class MainActivity : AppCompatActivity() {
    private lateinit var api: GitHubApi
    private lateinit var tokenStore: TokenStore
    private lateinit var status: TextView
    private lateinit var codeView: TextView
    private lateinit var loginButton: Button
    private val handler = Handler(Looper.getMainLooper())
    private var deviceCode: String? = null
    private var verificationUri: String? = null
    private var pollIntervalSeconds: Long = 5
    private val pollRunnable = object : Runnable {
        override fun run() {
            pollDevice()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        tokenStore = TokenStore(this)
        if (!tokenStore.githubToken.isNullOrEmpty()) {
            openRepos()
            finish()
            return
        }

        api = GitHubApi()
        val layout = screenLayout()
        layout.addTitle("NekoDev Android")
        status = layout.addStatus("Войди через GitHub, чтобы продолжить")
        loginButton = layout.addButton("Войти через GitHub") {
            if (verificationUri == null) {
                startDeviceFlow()
            } else {
                openVerification()
            }
        }
        codeView = layout.addStatus("")
        codeView.visibility = View.GONE
        setContentView(layout)
    }

    private fun startDeviceFlow() {
        status.text = "Получение кода GitHub..."
        loginButton.isEnabled = false
        api.post("/auth/native/device/start") { response ->
            runOnUiThread {
                if (response.code !in 200..299) {
                    showError(response)
                    loginButton.isEnabled = true
                    return@runOnUiThread
                }
                val data = JSONObject(response.body)
                deviceCode = data.getString("device_code")
                verificationUri = data.optString(
                    "verification_uri_complete",
                    data.optString("verification_uri"),
                )
                pollIntervalSeconds = data.optLong("interval", 5).coerceAtLeast(1)
                codeView.visibility = View.VISIBLE
                codeView.text = "Код: ${data.optString("user_code")}"
                status.text = "Открой GitHub и введи код"
                loginButton.isEnabled = true
                loginButton.text = "Открыть страницу GitHub"
                openVerification()
                schedulePoll()
            }
        }
    }

    private fun openVerification() {
        val uri = verificationUri ?: return
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(uri)))
        } catch (_: ActivityNotFoundException) {
            status.text = "Не удалось открыть браузер"
        }
    }

    private fun schedulePoll() {
        handler.removeCallbacks(pollRunnable)
        handler.postDelayed(pollRunnable, pollIntervalSeconds * 1000)
    }

    private fun pollDevice() {
        val code = deviceCode ?: return
        api.post(
            "/auth/native/device/poll",
            JSONObject().put("device_code", code),
        ) { response ->
            runOnUiThread {
                if (response.code == 202) {
                    status.text = "Ожидание подтверждения в GitHub..."
                    schedulePoll()
                    return@runOnUiThread
                }
                if (response.code !in 200..299) {
                    showError(response)
                    return@runOnUiThread
                }
                val data = JSONObject(response.body)
                if (data.optString("status") == "authenticated") {
                    tokenStore.githubToken = data.getString("access_token")
                    status.text = "Вход выполнен"
                    openRepos()
                    finish()
                } else {
                    schedulePoll()
                }
            }
        }
    }

    private fun showError(response: ApiResponse) {
        status.text = "Ошибка входа (${response.code})"
        loginButton.isEnabled = true
    }

    private fun openRepos() {
        startActivity(Intent(this, RepoActivity::class.java))
    }

    override fun onDestroy() {
        handler.removeCallbacks(pollRunnable)
        super.onDestroy()
    }
}
