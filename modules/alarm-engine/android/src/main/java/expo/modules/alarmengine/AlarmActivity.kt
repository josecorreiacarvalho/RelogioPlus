package expo.modules.alarmengine

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView
import org.json.JSONObject

class AlarmActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {

        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {

            setShowWhenLocked(true)
            setTurnScreenOn(true)

        } else {

            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }

        window.addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
        )

        window.statusBarColor = Color.parseColor("#24262B")
        window.navigationBarColor = Color.parseColor("#24262B")

        montarTela(intent)
    }

    override fun onNewIntent(intent: Intent) {

        super.onNewIntent(intent)

        setIntent(intent)

        montarTela(intent)
    }

    private fun montarTela(intent: Intent) {

        val alarme = try {

            JSONObject(
                intent.getStringExtra("alarme") ?: "{}"
            )

        } catch (_: Exception) {

            JSONObject()
        }

        val layout = LinearLayout(this).apply {

            orientation = LinearLayout.VERTICAL

            gravity = Gravity.CENTER

            setPadding(dp(24), dp(24), dp(24), dp(24))

            setBackgroundColor(
                Color.parseColor("#24262B")
            )
        }

        val titulo = criarTexto(
            "RelógioPlus",
            25f,
            "#9DDCFA"
        )

        val icone = criarTexto(
            "⏰",
            80f,
            "#FFFFFF"
        )

        val horario = criarTexto(
            alarme.optString("hora", "00:00"),
            65f,
            "#FFFFFF"
        )

        val nome = criarTexto(
            alarme.optString("nome", "Despertador"),
            21f,
            "#D1D5DB"
        )

        layout.addView(titulo)
        layout.addView(icone)
        layout.addView(horario)
        layout.addView(nome)

        val soneca = criarBotao(
            "Soneca • 10 minutos",
            "#363A42",
            "#9DDCFA"
        ) {

            enviarComando(AlarmService.SONECA)
        }

        val dispensar = criarBotao(
            "Dispensar",
            "#9DDCFA",
            "#17212B"
        ) {

            enviarComando(AlarmService.DISPENSAR)
        }

        layout.addView(soneca)
        layout.addView(dispensar)

        setContentView(layout)
    }

    private fun criarTexto(
        texto: String,
        tamanho: Float,
        cor: String
    ): TextView {

        return TextView(this).apply {

            text = texto
            textSize = tamanho

            setTextColor(Color.parseColor(cor))

            typeface = Typeface.create(
                "sans-serif-medium",
                Typeface.NORMAL
            )

            gravity = Gravity.CENTER

            setPadding(0, dp(10), 0, dp(10))
        }
    }

    private fun criarBotao(
        texto: String,
        fundo: String,
        cor: String,
        acao: () -> Unit
    ): TextView {

        return criarTexto(texto, 17f, cor).apply {

            background = GradientDrawable().apply {

                setColor(Color.parseColor(fundo))

                cornerRadius = dp(22).toFloat()
            }

            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(65)
            ).apply {

                topMargin = dp(20)
            }

            elevation = dp(5).toFloat()

            isClickable = true
            isFocusable = true

            setOnClickListener {

                acao()
            }
        }
    }

    private fun enviarComando(acao: String) {

        val comando = Intent(
            this,
            AlarmService::class.java
        ).apply {

            action = acao
        }

        startService(comando)

        finish()
    }

    private fun dp(valor: Int): Int {

        return (
            valor * resources.displayMetrics.density
        ).toInt()
    }
}