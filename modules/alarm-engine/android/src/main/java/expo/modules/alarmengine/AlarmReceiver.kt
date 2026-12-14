package expo.modules.alarmengine

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log

class AlarmReceiver : BroadcastReceiver() {

    override fun onReceive(
        context: Context,
        intent: Intent
    ) {

        if (
            intent.action !=
            "expo.modules.alarmengine.DISPARAR"
        ) {
            return
        }

        val id = intent.getStringExtra("id")
            ?: return

        val alarme = AlarmScheduler.buscar(
            context,
            id
        ) ?: return

        if (!alarme.optBoolean("ativo", true)) {
            return
        }

        try {

            val serviceIntent = Intent(
                context,
                AlarmService::class.java
            ).apply {

                action =
                    "expo.modules.alarmengine.INICIAR"

                putExtra(
                    "alarme",
                    alarme.toString()
                )
            }

            if (
                Build.VERSION.SDK_INT >=
                Build.VERSION_CODES.O
            ) {

                context.startForegroundService(
                    serviceIntent
                )

            } else {

                context.startService(
                    serviceIntent
                )
            }

        } catch (erro: Exception) {

            Log.e(
                "AlarmReceiver",
                "Erro ao iniciar o despertador",
                erro
            )

            return
        }

        try {

            AlarmScheduler.aposDisparo(
                context,
                alarme
            )

        } catch (erro: Exception) {

            Log.e(
                "AlarmReceiver",
                "Erro ao reagendar o alarme",
                erro
            )
        }
    }
}