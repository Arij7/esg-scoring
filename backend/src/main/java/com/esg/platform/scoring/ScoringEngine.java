package com.esg.platform.scoring;

import com.esg.platform.model.Pillar;
import com.esg.platform.model.ScoringDirection;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Moteur de calcul ESG. Classe pure (aucun accès base de données, aucun Spring) :
 * elle se teste donc très facilement.
 *
 * 1. normalize : transforme une valeur saisie en note de 0 à 100.
 * 2. compute   : moyenne pondérée par pilier (E, S, G), puis score global.
 *
 * Toutes les notes sont arrondies à 2 décimales (HALF_UP). Le score global est calculé à partir
 * des scores de piliers déjà arrondis : on retrouve donc exactement les mêmes valeurs que celles
 * enregistrées en base (calcul reproductible).
 */
public final class ScoringEngine {

    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final int SCALE = 2;

    private ScoringEngine() {
    }

    /** Un indicateur avec sa définition (seuils, sens, poids) et la valeur saisie. */
    public record IndicatorInput(Pillar pillar,
                                 ScoringDirection direction,
                                 BigDecimal minThreshold,
                                 BigDecimal maxThreshold,
                                 BigDecimal weight,
                                 BigDecimal numericValue,
                                 Boolean booleanValue) {
    }

    /** Poids des trois piliers d'une méthodologie (leur somme vaut 1). */
    public record PillarWeights(BigDecimal e, BigDecimal s, BigDecimal g) {
    }

    public record Result(BigDecimal scoreE, BigDecimal scoreS, BigDecimal scoreG, BigDecimal scoreGlobal) {
    }

    /** Note de 0 à 100 pour un indicateur. */
    public static BigDecimal normalize(IndicatorInput in) {
        if (in.direction() == ScoringDirection.BOOLEAN) {
            if (in.booleanValue() == null) {
                throw new IllegalArgumentException("Valeur booléenne manquante");
            }
            return in.booleanValue() ? HUNDRED.setScale(SCALE) : ZERO.setScale(SCALE);
        }

        if (in.numericValue() == null) {
            throw new IllegalArgumentException("Valeur numérique manquante");
        }
        BigDecimal range = in.maxThreshold().subtract(in.minThreshold());
        if (range.signum() <= 0) {
            throw new IllegalArgumentException("Le seuil min doit être inférieur au seuil max");
        }

        BigDecimal distance = in.direction() == ScoringDirection.HIGHER_IS_BETTER
                ? in.numericValue().subtract(in.minThreshold())
                : in.maxThreshold().subtract(in.numericValue());

        BigDecimal score = HUNDRED.multiply(distance).divide(range, 10, RoundingMode.HALF_UP);
        if (score.compareTo(ZERO) < 0) {
            score = ZERO;
        }
        if (score.compareTo(HUNDRED) > 0) {
            score = HUNDRED;
        }
        return score.setScale(SCALE, RoundingMode.HALF_UP);
    }

    /** Scores E, S, G et global à partir de tous les indicateurs d'une évaluation. */
    public static Result compute(List<IndicatorInput> inputs, PillarWeights weights) {
        BigDecimal e = pillarScore(inputs, Pillar.E);
        BigDecimal s = pillarScore(inputs, Pillar.S);
        BigDecimal g = pillarScore(inputs, Pillar.G);

        BigDecimal global = weights.e().multiply(e)
                .add(weights.s().multiply(s))
                .add(weights.g().multiply(g))
                .setScale(SCALE, RoundingMode.HALF_UP);

        return new Result(e, s, g, global);
    }

    /** Moyenne pondérée (poids de l'indicateur) des notes normalisées d'un pilier. */
    private static BigDecimal pillarScore(List<IndicatorInput> inputs, Pillar pillar) {
        BigDecimal weightedSum = ZERO;
        BigDecimal totalWeight = ZERO;
        for (IndicatorInput in : inputs) {
            if (in.pillar() == pillar) {
                weightedSum = weightedSum.add(normalize(in).multiply(in.weight()));
                totalWeight = totalWeight.add(in.weight());
            }
        }
        if (totalWeight.signum() == 0) {
            throw new IllegalArgumentException("Aucun indicateur pour le pilier " + pillar);
        }
        return weightedSum.divide(totalWeight, SCALE, RoundingMode.HALF_UP);
    }
}
