import Neuron
-- Discrete GLIF1 (forward Euler), any Archimedean ordered field, and the ℚ / ℝ instances
#print axioms Neuron.GLIF1.free_eq
#print axioms Neuron.GLIF1.free_exceeds_iff
#print axioms Neuron.GLIF1.rheobase
#print axioms Neuron.GLIF1.spike_gap
#print axioms Neuron.GLIF1.spike_gap_time
#print axioms Neuron.GLIF1.first_spike_iff
#print axioms Neuron.GLIF1.isi_eq
#print axioms Neuron.GLIF1.free_eq_rat
#print axioms Neuron.GLIF1.free_eq_real
#print axioms Neuron.GLIF1.rheobase_rat
#print axioms Neuron.GLIF1.rheobase_real
#print axioms Neuron.GLIF1.spike_gap_rat
#print axioms Neuron.GLIF1.spike_gap_real
#print axioms Neuron.GLIF1.first_spike_iff_rat
#print axioms Neuron.GLIF1.first_spike_iff_real
-- Continuous LIF over ℝ
#print axioms Neuron.LIF.unique
#print axioms Neuron.LIF.solution_from_rest
#print axioms Neuron.LIF.solution_from_rest_exists
#print axioms Neuron.LIF.decay_to_rest
#print axioms Neuron.LIF.reaches_iff
#print axioms Neuron.LIF.reaches_ge_iff
#print axioms Neuron.LIF.first_passage
#print axioms Neuron.LIF.next_spike_time
#print axioms Neuron.LIF.rate_lt
#print axioms Neuron.LIF.count_le
#print axioms Neuron.LIF.rate_le
-- Dendritic XOR
#print axioms Neuron.Xor.no_threshold_unit
#print axioms Neuron.Xor.computesXor_iff
#print axioms Neuron.Xor.computesXor_40_half
#print axioms Neuron.Xor.computesXor_rat
#print axioms Neuron.Xor.not_computesXor_40_one
#print axioms Neuron.Xor.dendrite_beats_threshold_unit
