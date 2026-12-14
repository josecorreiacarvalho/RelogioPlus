package expo.modules.alarmengine

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Log
import org.json.JSONObject

class AlarmService : Service() {

    companion object {

        const val CANAL = "relogioplus_despertador"

        const val NOTIFICACAO_ID = 1001

        const val INICIAR =
            "expo.modules.alarmengine.INICIAR"

        const val DISPENSAR =
            "expo.modules.alarmengine.DISPENSAR"

        const val SONECA =
            "expo.modules.alarmengine.SONECA"
    }

    private var player: MediaPlayer? = null

    private var vibrador: Vibrator? = null

    private var wakeLock: PowerManager.WakeLock? = null

    private var alarmeAtual: JSONObject? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {

        super.onCreate()

        criarCanal()
    }

    override fun onStartCommand(
        intent: Intent?,
        flags: Int,
        startId: Int
    ): Int {

        when (intent?.action) {

            INICIAR -> {

                val dados = intent.getStringExtra("alarme")

                if (dados == null) {

                    stopSelf()

                    return START_NOT_STICKY
                }

                try {

                    val alarme = JSONObject(dados)

                    pararReproducao()

                    alarmeAtual = alarme

                    startForeground(
                        NOTIFICACAO_ID,
                        criarNotificacao(alarme)
                    )

                    manterProcessadorAtivo()

                    reproduzirSom(alarme)

                    if (
                        alarme.optBoolean("vibracao", true)
                    ) {

                        iniciarVibracao()
                    }

                } catch (erro: Exception) {

                    Log.e(
                        "AlarmService",
                        "Erro ao iniciar alarme",
                        erro
                    )

                    encerrar()
                }
            }

            DISPENSAR -> {

                encerrar()
            }

            SONECA -> {

                val alarme = alarmeAtual

                if (alarme != null) {

                    try {

                        AlarmScheduler.agendarSoneca(
                            this,
                            alarme,
                            10
                        )

                    } catch (erro: Exception) {

                        Log.e(
                            "AlarmService",
                            "Erro ao programar soneca",
                            erro
                        )

                        return START_NOT_STICKY
                    }
                }

                encerrar()
            }

            else -> {

                encerrar()
            }
        }

        return START_NOT_STICKY
    }

    private fun criarCanal() {

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

            val canal = NotificationChannel(
                CANAL,
                "Despertador",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {

                description =
                    "Alarmes ativos do RelógioPlus"

                setSound(null, null)

                enableVibration(false)

                lockscreenVisibility =
                    Notification.VISIBILITY_PUBLIC
            }

            val manager = getSystemService(
                Context.NOTIFICATION_SERVICE
            ) as NotificationManager

            manager.createNotificationChannel(canal)
        }
    }

    private fun criarNotificacao(
        alarme: JSONObject
    ): Notification {

        val telaIntent = Intent(
            this,
            AlarmActivity::class.java
        ).apply {

            flags =
                Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP

            putExtra(
                "alarme",
                alarme.toString()
            )
        }

        val telaPending = PendingIntent.getActivity(
            this,
            100,
            telaIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or
                PendingIntent.FLAG_IMMUTABLE
        )

        val dispensarIntent = Intent(
            this,
            AlarmService::class.java
        ).apply {

            action = DISPENSAR
        }

        val dispensarPending = PendingIntent.getService(
            this,
            101,
            dispensarIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or
                PendingIntent.FLAG_IMMUTABLE
        )

        val sonecaIntent = Intent(
            this,
            AlarmService::class.java
        ).apply {

            action = SONECA
        }

        val sonecaPending = PendingIntent.getService(
            this,
            102,
            sonecaIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or
                PendingIntent.FLAG_IMMUTABLE
        )

        val builder =
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

                Notification.Builder(this, CANAL)

            } else {

                Notification.Builder(this)
            }

        return builder

            .setSmallIcon(
                android.R.drawable.ic_lock_idle_alarm
            )

            .setContentTitle(
                alarme.optString("nome", "Despertador")
            )

            .setContentText(
                alarme.optString("hora", "")
            )

            .setCategory(Notification.CATEGORY_ALARM)

            .setVisibility(Notification.VISIBILITY_PUBLIC)

            .setPriority(Notification.PRIORITY_MAX)

            .setOngoing(true)

            .setAutoCancel(false)

            .setContentIntent(telaPending)

            .setFullScreenIntent(
                telaPending,
                true
            )

            .addAction(
                android.R.drawable.ic_media_pause,
                "Soneca",
                sonecaPending
            )

            .addAction(
                android.R.drawable.ic_menu_close_clear_cancel,
                "Dispensar",
                dispensarPending
            )

            .build()
    }

    private fun reproduzirSom(
        alarme: JSONObject
    ) {

        val som = alarme.optJSONObject("som")

        val tipo = som?.optString(
            "tipo",
            "padrao"
        ) ?: "padrao"

        if (tipo == "silencioso") {

            return
        }

        val uriPadrao = RingtoneManager.getDefaultUri(
            RingtoneManager.TYPE_ALARM
        )

        val endereco = som?.optString("uri", "") ?: ""

        val uri = if (
            tipo == "padrao" ||
            endereco.isBlank()
        ) {

            uriPadrao

        } else {

            Uri.parse(endereco)
        }

        try {

            iniciarPlayer(uri)

        } catch (erro: Exception) {

            Log.e(
                "AlarmService",
                "Som selecionado indisponível",
                erro
            )

            try {

                iniciarPlayer(uriPadrao)

            } catch (erroPadrao: Exception) {

                Log.e(
                    "AlarmService",
                    "Erro ao reproduzir som padrão",
                    erroPadrao
                )
            }
        }
    }

    private fun iniciarPlayer(uri: Uri) {

        player?.release()

        player = null

        val novoPlayer = MediaPlayer()

        try {

            novoPlayer.setAudioAttributes(
                AudioAttributes.Builder()

                    .setUsage(
                        AudioAttributes.USAGE_ALARM
                    )

                    .setContentType(
                        AudioAttributes.CONTENT_TYPE_MUSIC
                    )

                    .build()
            )

            novoPlayer.setDataSource(
                this,
                uri
            )

            novoPlayer.isLooping = true

            novoPlayer.prepare()

            novoPlayer.start()

            player = novoPlayer

        } catch (erro: Exception) {

            novoPlayer.release()

            throw erro
        }
    }

    private fun iniciarVibracao() {

        vibrador =
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {

                val manager = getSystemService(
                    Context.VIBRATOR_MANAGER_SERVICE
                ) as VibratorManager

                manager.defaultVibrator

            } else {

                @Suppress("DEPRECATION")
                getSystemService(
                    Context.VIBRATOR_SERVICE
                ) as Vibrator
            }

        val padrao = longArrayOf(
            0,
            800,
            500,
            800,
            1200
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

            vibrador?.vibrate(
                VibrationEffect.createWaveform(
                    padrao,
                    0
                )
            )

        } else {

            @Suppress("DEPRECATION")
            vibrador?.vibrate(
                padrao,
                0
            )
        }
    }

    private fun manterProcessadorAtivo() {

        val manager = getSystemService(
            Context.POWER_SERVICE
        ) as PowerManager

        wakeLock = manager.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "RelogioPlus:Alarme"
        )

        wakeLock?.acquire(
            10 * 60 * 1000L
        )
    }

    private fun pararReproducao() {

        try {

            player?.stop()

        } catch (_: Exception) {
        }

        player?.release()

        player = null

        vibrador?.cancel()

        vibrador = null

        if (wakeLock?.isHeld == true) {

            wakeLock?.release()
        }

        wakeLock = null
    }

    private fun encerrar() {

        pararReproducao()

        alarmeAtual = null

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {

            stopForeground(STOP_FOREGROUND_REMOVE)

        } else {

            @Suppress("DEPRECATION")
            stopForeground(true)
        }

        stopSelf()
    }

    override fun onDestroy() {

        pararReproducao()

        super.onDestroy()
    }
}