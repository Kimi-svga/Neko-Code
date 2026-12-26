package dev.nekodev.app

import android.content.Context
import android.graphics.Typeface
import android.text.InputType
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.Spinner
import android.widget.TextView

fun Context.dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

fun Context.screenLayout(): LinearLayout = LinearLayout(this).apply {
    orientation = LinearLayout.VERTICAL
    setPadding(dp(20), dp(20), dp(20), dp(20))
}

fun LinearLayout.addTitle(text: String): TextView {
    val view = TextView(context).apply {
        this.text = text
        textSize = 24f
        setTypeface(typeface, Typeface.BOLD)
        setPadding(0, 0, 0, context.dp(12))
    }
    addView(view)
    return view
}

fun LinearLayout.addStatus(text: String): TextView {
    val view = TextView(context).apply {
        this.text = text
        textSize = 14f
        setPadding(0, context.dp(8), 0, context.dp(8))
    }
    addView(view)
    return view
}

fun LinearLayout.addButton(text: String, action: () -> Unit): Button {
    val button = Button(context).apply {
        this.text = text
        setOnClickListener { action() }
    }
    addView(
        button,
        LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
        ),
    )
    return button
}

fun LinearLayout.addInput(
    hint: String,
    multiLine: Boolean = false,
    weight: Float = 0f,
): EditText {
    val input = EditText(context).apply {
        this.hint = hint
        inputType = if (multiLine) {
            InputType.TYPE_CLASS_TEXT or
                InputType.TYPE_TEXT_FLAG_MULTI_LINE or
                InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
        } else {
            InputType.TYPE_CLASS_TEXT
        }
        isSingleLine = !multiLine
        minLines = if (multiLine) 12 else 1
        gravity = if (multiLine) Gravity.TOP else Gravity.CENTER_VERTICAL
        if (multiLine) typeface = Typeface.MONOSPACE
    }
    val params = LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        if (multiLine) 0 else ViewGroup.LayoutParams.WRAP_CONTENT,
    )
    if (multiLine) params.weight = weight
    addView(input, params)
    return input
}

fun LinearLayout.addList(weight: Float = 1f): ListView {
    val list = ListView(context)
    addView(
        list,
        LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            0,
            weight,
        ),
    )
    return list
}

fun LinearLayout.addSpinner(): Spinner {
    val spinner = Spinner(context)
    addView(
        spinner,
        LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
        ),
    )
    return spinner
}
