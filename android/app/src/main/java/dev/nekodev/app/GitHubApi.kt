package dev.nekodev.app

import java.util.concurrent.TimeUnit
import okhttp3.Call
import okhttp3.Callback
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import org.json.JSONObject

class ApiResponse(val code: Int, val body: String)

class GitHubApi(private val token: String? = null) {
    private val client = OkHttpClient.Builder()
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .build()
    private val backendUrl = BuildConfig.BACKEND_URL.trimEnd('/')
    private val json = "application/json; charset=utf-8".toMediaType()

    fun get(path: String, callback: (ApiResponse) -> Unit) {
        request("GET", path, null, callback)
    }

    fun post(path: String, body: JSONObject? = null, callback: (ApiResponse) -> Unit) {
        request("POST", path, body, callback)
    }

    fun put(path: String, body: JSONObject, callback: (ApiResponse) -> Unit) {
        request("PUT", path, body, callback)
    }

    private fun request(
        method: String,
        path: String,
        body: JSONObject?,
        callback: (ApiResponse) -> Unit,
    ) {
        val builder = Request.Builder()
            .url(backendUrl + path)
            .header("Accept", "application/json")
        if (token != null) {
            builder.header("Authorization", "Bearer $token")
        }
        val requestBody = (body?.toString() ?: "").toRequestBody(json)
        when (method) {
            "GET" -> builder.get()
            "POST" -> builder.post(requestBody)
            "PUT" -> builder.put(requestBody)
        }
        client.newCall(builder.build()).enqueue(object : Callback {
            override fun onFailure(call: Call, e: java.io.IOException) {
                callback(ApiResponse(0, e.message ?: "Network error"))
            }

            override fun onResponse(call: Call, response: Response) {
                response.use {
                    callback(ApiResponse(it.code, it.body?.string() ?: ""))
                }
            }
        })
    }
}
