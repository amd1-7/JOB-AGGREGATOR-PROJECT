package main

import (
	"github.com/prometheus/client_golang/prometheus"
)

func main() {

	CPULoadAverageGauge := prometheus.NewGaugeVec(prometheus.GaugeOpts{
		Name: "charge_supporté_cpu",
		Help: "Nombre de processus en cours par rapport au nombre de coeur",
	}, []string{"seuil_critique"})

	RAMUsedGauge := prometheus.NewGaugeVec(prometheus.GaugeOpts{
		Name: "ram-utilisé",
		Help: "Pourcentage de la ram utilisé",
	}, []string{"seuil_critique"})

	prometheus.MustRegister(CPULoadAverageGauge)
	prometheus.MustRegister(RAMUsedGauge)

	go CPULoad(CPULoadAverageGauge)
	go RAMUsed(RAMUsedGauge)
	ServerMonitoring()
}
